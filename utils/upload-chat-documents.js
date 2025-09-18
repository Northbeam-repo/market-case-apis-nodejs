import multer from 'multer';
import decodeJwtToken from './decode-jwt-token.js';
let logged_in_user = null;            
const storage = multer.diskStorage({
    destination: function(req,file,cb){
        logged_in_user = decodeJwtToken(req,'res');
        cb(null,`public/${logged_in_user.userId}/chat_documents/`);
    },

    filename: function(req,file,cb){    
        cb(null,file.originalname);
    }
});

const uploadChatDocuments = multer({
    storage,
    limits: {
        fileSize: 20000000 // 20MB
    }
}).any();
export { uploadChatDocuments }