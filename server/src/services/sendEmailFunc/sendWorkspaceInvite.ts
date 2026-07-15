import { sendMail } from "../email";
import { inviteUserTemplate } from "../email/templates/workspaceInvite.template";

export const sendWorkspaceInviteEmail = async ({
  to,
  name,
  workspaceName,
  ownerName,
  inviteLink,
}: {
  to: string;
  name: string;
  workspaceName: string;
  ownerName: string;
  inviteLink: string;
}) => {
  const html = inviteUserTemplate({
    name,
    workspaceName,
    ownerName,
    inviteLink,
  });

  return await sendMail({
    to,
    subject: `You're invited to join ${workspaceName}`,
    html,
  });
};
