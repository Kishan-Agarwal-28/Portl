import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/organization/access";

const statement = {
  ...defaultStatements, 

  visitor:   ["create", "read", "approve", "reject", "delete"],
  amenity:   ["create", "read", "book", "update", "delete"],
  notice:    ["create", "read", "update", "delete"],
  poll:      ["create", "read", "vote", "update", "delete"],
  helpdesk:  ["create", "read", "update", "close", "delete"],
  bill:      ["create", "read", "update", "delete"],
  staff:     ["create", "read", "update", "delete"],
  ac:        ["create", "read", "update", "delete"], 
} as const;

export const ac = createAccessControl(statement);


export const owner = ac.newRole({
    ...adminAc.statements, 
  visitor:  ["create", "read", "approve", "reject", "delete"],
  amenity:  ["create", "read", "book", "update", "delete"],
  notice:   ["create", "read", "update", "delete"],
  poll:     ["create", "read", "vote", "update", "delete"],
  helpdesk: ["create", "read", "update", "close", "delete"],
  bill:     ["create", "read", "update", "delete"],
  staff:    ["create", "read", "update", "delete"],
  ac:       ["create", "read", "update", "delete"],
});

export const admin = ac.newRole({
  // Secretary / committee member — everything except deleting society or billing setup
  ...adminAc.statements,
  visitor:  ["create", "read", "approve", "reject", "delete"],
  amenity:  ["create", "read", "book", "update"],
  notice:   ["create", "read", "update"],
  poll:     ["create", "read", "vote", "update"],
  helpdesk: ["create", "read", "update", "close"],
  bill:     ["create", "read", "update"],
  staff:    ["create", "read", "update"],
  ac:       ["create", "read", "update"],
});

export const member = ac.newRole({
  // Resident — raise tickets, book amenities, vote, view, approve own visitors
  visitor:  ["create", "read", "approve", "reject"],
  amenity:  ["read", "book"],
  notice:   ["read"],
  poll:     ["read", "vote"],
  helpdesk: ["create", "read"],
  bill:     ["read"],
  staff:    ["read"],
  ac:       ["read"],
});

// Guard — separate built-in role, can be further customized per society
export const guard = ac.newRole({
  visitor:  ["create", "read", "approve"], // register, view, mark entry/exit
  helpdesk: ["create", "read"],
  staff:    ["read"],
  ac:       ["read"],
});