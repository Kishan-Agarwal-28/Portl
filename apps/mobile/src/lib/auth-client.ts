import { createAuthClient } from "better-auth/react";
import { organizationClient, jwtClient, inferOrgAdditionalFields ,inferAdditionalFields} from "better-auth/client/plugins";
import {auth} from "@repo/server/src/lib/auth"
import { ac, admin, guard, member, owner } from "@repo/server/src/lib/permissions";
import * as SecureStore from "expo-secure-store";
import { expoClient } from "@better-auth/expo/client";

 
export const authClient = createAuthClient({
  baseURL: "http://10.71.41.19:3000",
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