import nodemailer from 'nodemailer';

const forgotPasswordMailer = async (res,email,mailOptions) => {
    
    const transporter = nodemailer.createTransport({
            
        // service: 'gmail',
        // auth: {
        //     user: 'magjcdtest@gmail.com',
        //     pass: 'cyngwzvntljbjlsa'
        // }

        service: 'brevo',
        auth: {
            user: 'sy@marketcase.com',
            pass: 'sWcSp7IFdbajMxP5'
        }
        
    });

    
    await transporter.sendMail(mailOptions).then((response)=>{
        res.status(200).json({'success':'true','message':'Please check your email. We have sent you a link to reset your password'});
        return;    
    }).catch((error)=>{
        let exception_error = {};
        exception_error.exception_error = [error]
        res.status(422).json({'success':'false','message':'error occurred','errors':`something went wrong, verification code could not be generated ${error}`});
        return;
    });
}

export default forgotPasswordMailer;