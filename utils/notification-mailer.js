import nodemailer from 'nodemailer';

const notificationMailer = async (res,mailOptions) => {
    
    const transporter = nodemailer.createTransport({

        service: 'gmail',
        auth: {
            user: 'magjcdtest@gmail.com',
            pass: 'cyngwzvntljbjlsa'
        }
        
    });

    await transporter.sendMail(mailOptions).then((response)=>{
        console.log('notification sent');
    }).catch((error)=>{
        let exception_error = {};
        exception_error.exception_error = [error]
        res.status(422).json({'success':'false','message':'error occurred','errors':exception_error});
        return;
    });
}

export default notificationMailer;