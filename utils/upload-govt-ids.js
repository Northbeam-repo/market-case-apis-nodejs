import multer from 'multer';
import decodeJwtToken from './decode-jwt-token.js';

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        // let logged_in_user = null;            
        // logged_in_user = decodeJwtToken(req,res);
        // console.log(logged_in_user);
        console.log(`public/${req.body.user_id}/personal_documents/`);
        cb(null,`public/${req.body.user_id}/personal_documents/`); // this user_id address will be sent from front end
        // cb(null,`public/dev.ali.artech@gmail.com/personal_documents/`); // this user_id address will be sent from front end, it is hard coded for now
    },
    
    filename: function(req,file,cb){
        console.log(file.fieldname+'.jpg');
        cb(null,file.fieldname+'.jpg');
    }
});

const uploadGovtIds = multer({storage:storage}).any();
export { uploadGovtIds }