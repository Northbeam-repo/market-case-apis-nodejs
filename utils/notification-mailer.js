import nodemailer from 'nodemailer';

const notificationMailer = async (res,mailOptions) => {
    
    const transporter = nodemailer.createTransport({

        service: 'gmail',
        auth: {
            user: 'magjcdtest@gmail.com',
            pass: 'cyngwzvntljbjlsa'
        }
        
        // service: 'brevo',
        // auth: {
        //     user: 'sy@marketcase.com',
        //     pass: 'sWcSp7IFdbajMxP5'
        // }
        
    });

    await transporter.sendMail(mailOptions).then((response)=>{
        // res.status(200).json({'success':'true','message':'notifications sent'});
        // return;
        console.log('notification sent');
    }).catch((error)=>{
        let exception_error = {};
        exception_error.exception_error = [error]
        res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
        return;
    });
}

export default notificationMailer;