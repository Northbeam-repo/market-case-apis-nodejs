import nodemailer from 'nodemailer';

const mailer = async (res,email,mailOptions) => {
        const transporter = nodemailer.createTransport({
            service: 'brevo',
            auth: {
                user: 'sy@marketcase.com',
                pass: 'sWcSp7IFdbajMxP5'
            }
            
        });

        const send_email = await transporter.sendMail(mailOptions);
        if(send_email){
            res.status(200).json({'success':'true','message':'please check your email'});
            return;    
        }
}

export default mailer;