import { logger } from "@/utils/logger";
import { env } from "@env";
import type { FastifyReply, FastifyRequest } from "fastify";
import { Resend } from "resend";
import { z } from "zod";
import { userVerificationTemplate, userInviteTemplate,userInviteTextTemplate,userVerificationTextTemplate } from "./templates"; 
import { Receiver } from "@upstash/qstash";
const resend = new Resend(env.RESEND_API_KEY);

export const SendEmailProps = z.object({
  to: z.string(),
  subject: z.string(),
  template: z.discriminatedUnion("name", [
    z.object({
      name: z.literal("user-invitation"),
      societyName: z.string(),
      inviteLink: z.string(),
      userName: z.string(),
    }),
    z.object({
      name: z.literal("user-verification"),
      verificationLink: z.string(),
      userName: z.string(),
    })
  ]),
  cc: z.string().optional(),
  bcc: z.string().optional(),
  html: z.string().optional(),
  text: z.string().optional(),
  from: z.string().optional(),
  replyTo: z.string().optional(),
  headers: z.record(z.string(), z.string()).optional(),
  attachments: z.array(z.object({
    filename: z.string(),
    path: z.string(),
    cid: z.string(),
    disposition: z.enum(["attachment", "inline"]).optional(),
    type: z.string().optional(),
    contentId: z.string().optional(),
    encoding: z.string().optional(),
    headers: z.record(z.string(), z.string()).optional(),
    url: z.string().optional(),
    data: z.string().optional(),
    alt: z.string().optional(),
    inline: z.boolean().optional(),
    size: z.number().optional(),
  })).optional(),
});

export const sendEmail = async (request: FastifyRequest, response: FastifyReply) => {
const receiver = new Receiver({
  currentSigningKey: env.QSTASH_CURRENT_SIGNING_KEY,
  nextSigningKey: env.QSTASH_NEXT_SIGNING_KEY,
});
  const result = await SendEmailProps.safeParseAsync(request.body);
  
  if (!result.success) {
    return response.status(400).send({ error: result.error.message });
  }
const signature = request.headers["upstash-signature"];

if (!signature) {
  logger.error("Missing Upstash-Signature header");
  return response.status(400).send({ error: "Missing signature header" });
}
const isValid = await receiver.verify({
  body: JSON.stringify(result.data),
  signature:signature as string,
  url:"https://80e3-2409-40e5-116b-d2e9-4474-dd63-9bf9-f5a8.ngrok-free.app/api/emails/send",
});
if (!isValid) {
  return response.status(400).send({ error: "Invalid signature" });
}
  const { data } = result;
  let emailHtml = data.html;
  if (!emailHtml) {
    switch (data.template.name) {
      case "user-verification":
        emailHtml = userVerificationTemplate({
          verificationLink: data.template.verificationLink,
          userName: data.template.userName
        });
        break;
      case "user-invitation":
        emailHtml = userInviteTemplate({
            societyName: data.template.societyName,
            inviteLink: data.template.inviteLink,
            userName: data.template.userName,
        });
        break;
    }
  }
let textHtml = data.text;
if (!textHtml) {
  switch (data.template.name) {
    case "user-verification":
      textHtml = userVerificationTextTemplate({
        verificationLink: data.template.verificationLink,
        userName: data.template.userName
      });
      break;
    case "user-invitation":
      textHtml = userInviteTextTemplate({
        inviteLink: data.template.inviteLink,
        userName: data.template.userName,
        societyName: data.template.societyName
      });
      break;
  }
}
  try {
    await resend.emails.send({
      from: data.from || "onboarding@letshost.dpdns.org",
      to: data.to,
      subject: data.subject,
      html: emailHtml,
      cc: data.cc,
      bcc: data.bcc,
      text: textHtml,
      replyTo: data.replyTo,
      headers: data.headers,
      attachments: data.attachments
    });

    logger.info(`Sending ${data.template.name} email to ${data.to}`);
    return response.send({ success: true, message: "Email sent successfully" });

  } catch (error) {
    logger.error(error, "Error sending email via Resend");
    return response.status(500).send({ error: "Failed to send email" });
  }
};