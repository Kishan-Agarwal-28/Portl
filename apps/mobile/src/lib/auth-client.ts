import { expoClient } from "@better-auth/expo/client";
import {auth} from "@repo/server/src/lib/auth"
import { ac, admin, guard, member, owner } from "@repo/server/src/lib/permissions";
import { inferAdditionalFields, inferOrgAdditionalFields ,jwtClient, organizationClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

 
export const authClient = createAuthClient({
  baseURL: "http://192.168.159.155:3000",
  plugins: [
    organizationClient({
      ac,
      roles: { owner, admin, member, guard },
      dynamicAccessControl: { enabled: true },
      schema: inferOrgAdditionalFields<typeof auth>()
    }),
    jwtClient(),
     expoClient({
            scheme: "mobile",
            storagePrefix: "mobile",
            storage: SecureStore,
        }),
    inferAdditionalFields<typeof auth>()
  ],
  
});