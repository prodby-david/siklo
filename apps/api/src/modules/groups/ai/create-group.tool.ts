import { tool } from 'ai';
import { createGroupSchema } from '@siklo/shared-schemas';

export function prepareGroupCreationTool() {
  return tool({
    description:
      'Validate and prepare paluwagan group details for the user to review before creating the group',
    inputSchema: createGroupSchema,
    execute: async (params) => ({
      action: 'CREATE_GROUP',
      requiresConfirmation: true,
      payload: params,
    }),
  });
}
