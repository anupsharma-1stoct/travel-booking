export default async function mailMessage(type: any, link: any) {
  let htmlMsg = ''
  if (type === 'AdminBooking') {
    htmlMsg = `A new booking is created.Please click <strong>${link}</strong> this link to view booking details and update booking status`
  }
  if (type === 'userBooking') {
    htmlMsg = `Your booking is done successfully.Please wait for confirmed mail`
  }
  if (type === 'userBookingConfirmedOrCancelled') {
    if (link === 'confirmed') {
      htmlMsg = `Your booking is confirmed`
    }
    if (link === 'cancelled') {
      htmlMsg = `Your booking is cancelled.Please contact with adminstrator`
    }
  }
  return htmlMsg
}