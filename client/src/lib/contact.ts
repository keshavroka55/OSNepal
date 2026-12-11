export const CONTACT_EMAIL = 'keshavrokaya1244@gmail.com';
export const MAIL_SUBJECT = 'Hello from OSNepal: connect / feedback / suggestion';
export const MAIL_BODY = `Hello,

I found OSNepal and wanted to reach out.

I'm writing to (delete what doesn't apply):
- Connect / collaborate
- Share my project
- Give feedback
- Share a suggestion

[Write your message here]


Name:
Role (student, developer, founder, etc.):
Project / profile link (optional):

Thanks!`;

export const gmailComposeUrl =
  `https://mail.google.com/mail/?view=cm&fs=1` +
  `&to=${encodeURIComponent(CONTACT_EMAIL)}` +
  `&su=${encodeURIComponent(MAIL_SUBJECT)}` +
  `&body=${encodeURIComponent(MAIL_BODY)}`;

export const mailtoUrl =
  `mailto:${CONTACT_EMAIL}` +
  `?subject=${encodeURIComponent(MAIL_SUBJECT)}` +
  `&body=${encodeURIComponent(MAIL_BODY)}`;