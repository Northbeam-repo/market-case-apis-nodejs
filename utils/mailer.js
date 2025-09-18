import nodemailer from 'nodemailer';

const mailer = async (res,email,mailOptions) => {
    
    // try {
        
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

        
        // transporter.sendMail(mailOptions).then((response)=>{
        //     console.log(response);
        //     res.status(200).json({'success':'true','message':'please check your email'});
        //     return;    
        // }).catch((error)=>{
        //     let exception_error = {};
        //     exception_error.exception_error = [error]
        //     res.status(422).json({'success':'false','message':'error occurred','errors':`something went wrong, verification code could not be generated ${error}`});
        //     return;
        // });

        const send_email = await transporter.sendMail(mailOptions);
        if(send_email){
            res.status(200).json({'success':'true','message':'please check your email'});
            return;    
        }
    // } catch (error) {
    //     let exception_error = {};
    //     exception_error.exception_error = [error]
    //     res.status(422).json({'success':'false','message':'error occurred','errors':`something went wrong, verification code could not be generated ${error}`});
    //     return;
    // }
    
}

export default mailer;