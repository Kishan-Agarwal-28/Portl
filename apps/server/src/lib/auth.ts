import { env } from "@env";
import { APIError, betterAuth  } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { jwt, organization } from "better-auth/plugins";
import { db } from "@/lib/db";
import { ac, admin, guard, member, owner } from "@/lib/permissions";
import { expo } from "@better-auth/expo";
import { client } from "@/utils/qstash.client";
import { SendEmailProps } from "@/services/emails/sendEmail";
import { z } from "zod";
const EMAIL_BACKOFF_SCHEDULE = [
  0, 30, 120, 300, 3600, 7200, 14400, 28800, 57600, 86400, 604800,
];

export function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

export const auth = betterAuth({
  trustedOrigins: [env.CLIENT_ORIGIN],
  database: prismaAdapter(db, {
    provider: "postgresql"
  }),
  user:{
      additionalFields: {
      emailVerificationRetryCount: {
        type: "number",
        defaultValue: 0,
      },
      lastVerificationEmailSentAt: {
        type: "date",
        required: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
    maxPasswordLength: 10,
    requireEmailVerification: true,
  },
  emailVerification: {
sendVerificationEmail: async ({ user, token }) => {
      const dbUser = await db.user.findUnique({
        where: { id: user.id },
        select: {
          emailVerificationRetryCount: true,
          lastVerificationEmailSentAt: true,
        },
      });
      if (!dbUser) {
        throw new APIError("BAD_REQUEST", {
          message: "User not found",
        });
      }
      if (dbUser?.lastVerificationEmailSentAt) {
        const lastSent = dbUser.lastVerificationEmailSentAt.getTime();
        const now = Date.now();
        const retryCount = dbUser.emailVerificationRetryCount;
        if (now - lastSent > 24 * 60 * 60 * 1000) {
          await db.user.update({
            where: { id: user.id },
            data: { emailVerificationRetryCount: 0 },
          });
        } else {
          const waitTimeSeconds =
            EMAIL_BACKOFF_SCHEDULE[
              Math.min(retryCount, EMAIL_BACKOFF_SCHEDULE.length - 1)
            ] || 0;
          const timeElapsedSeconds = (now - lastSent) / 1000;

          if (timeElapsedSeconds < waitTimeSeconds) {
            const remaining = Math.ceil(waitTimeSeconds - timeElapsedSeconds);

            throw new APIError("TOO_MANY_REQUESTS", {
              message: `Please wait ${formatDuration(remaining)} before resending.`,
            });
          }
        }
      }
      await db.user.update({
        where: { id: user.id },
        data: {
          emailVerificationRetryCount: { increment: 1 },
          lastVerificationEmailSentAt: new Date(),
        },
      });
      await client.publishJSON<z.infer<typeof SendEmailProps>>({
        topic: "send-email",
        body:{
          to: user.email,
          subject: "Verify your email address",
          template: {
            name: "user-verification",
            verificationLink: `${env.BETTER_AUTH_URL}/api/auth/verify-email/${token}`,
            userName: user.name,
          },
        },
        retries: 2,
      }
       );
    },
  },
  rateLimit: {
    enabled: true,
  },
  baseURL: env.BETTER_AUTH_URL, 
  socialProviders: {
    google: {
      prompt: "select_account",  
      clientId: env.GOOGLE_CLIENT_ID, 
      clientSecret: env.GOOGLE_CLIENT_SECRET, 
    },
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
  },
  experimental: { joins: true },
  plugins: [
    jwt(), 
    expo(),
    organization({
      ac,
      roles: { owner, admin, member, guard },
       dynamicAccessControl: { 
              enabled: true, 
               maximumRolesPerOrganization: 20,
            },
          organizationHooks:{
            afterCreateOrganization:async(data)=>{
              const org=await db.organization.findUnique({
                where:{id:data.organization.id}
          })
          if(org?.contactEmail===""){
            await db.organization.update({
              where:{id:data.organization.id},
              data:{contactEmail:data.user.email}
              })
          }
        }
      },
      cancelPendingInvitationsOnReInvite: true,
      requireEmailVerificationOnInvitation: true,
      sendInvitationEmail: async ({email,id,organization }) => {
        const user = await db.user.findUnique({
          where: { email },
          select: {
           name: true,
          },
        });
        if(!user){
          throw new APIError("BAD_REQUEST", {
            message: "Invalid email address",
          });
        }
        await client.publishJSON<z.infer<typeof SendEmailProps>>({
          topic: "send-email",
          body:{
            to: email,
            subject: "You've been invited to join",
            template: {
              name: "user-invitation",
              inviteLink: `${env.BETTER_AUTH_URL}/api/auth/accept-invitation/${id}`,
              userName: user.name,
              societyName: organization.name,
            },
          },
          retries: 2,
        }
         );
      },
      schema:{
        organization:{
          additionalFields:{
            address:{
              type: "string",
              required: true,
            },
          city:{
            type: "string",
            required: true,
          },
          state:{
            type: "string",
            required: true,
          },
           pincode:{
             type:"string",
             required: true,
           }, 
           totalFlats:{
             type:"string",
             required: true,
           },
           registrationNo:{
             type:"string",
             required: true,
           },
         contactEmail:{
           type:"string",
           required: true,
           defaultValue: "",
       } ,
       contactPhone:{
         type:"string",
         required: true,
       }
          }
        },
         member: {
      additionalFields: {
        flatId: {      
          type: "string",
          required: false,
          input: true,
        },
      },
    },
         organizationRole: {
          additionalFields: {
            color: { type: "string", defaultValue: "#6366f1" },
          },
        },
      }
    }),
  ],
});