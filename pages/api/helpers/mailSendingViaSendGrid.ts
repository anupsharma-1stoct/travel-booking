import sgMail from '@sendgrid/mail';
import mailMessage from './mailMessage';
const sendGridApiKey: any = process.env.SENDGRID_API_KEY
const sendGridEmailAddress: any = process.env.SENDGRID_MAIL_ADDRESS
export default async function mailSendingViaSendGrid(senderAddreess: string, otp: any, type: any) {
  let mailMessages
  if (type) {
    mailMessages = await mailMessage(type, otp)
  } else {
    mailMessages = `Enter <strong>${otp}</strong> in the app to verify your email address '${senderAddreess}' and complete the process!`
  }
  console.log({ mailMessages });

  sgMail.setApiKey(sendGridApiKey);
  const mailData = {
    to: senderAddreess,
    from: sendGridEmailAddress,
    subject: 'Verification Code',
    html: `${mailMessages}`,
  };
  let data: any = {}
  await sgMail.send(mailData).then((obj: any) => {
    if (obj[0].statusCode === 202) {
      data.status = true
      data.message = 'Mail sent successfully'
    }
  }, error => {
    if (error.response) {
      for (const errMsg of error.response.body.errors) {
        if (errMsg.field === 'from.email') {
          data.status = false
          data.message = 'Your sendgrid email address does not provide'
        } else if (errMsg.field === 'personalizations.0.to') {
          data.status = false
          data.message = 'Your sender email address does not provide'
        } else {
          data.status = false
          data.message = error.response.body
        }
      }
    }
  });
  return data
}