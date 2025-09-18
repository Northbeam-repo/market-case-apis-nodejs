import multer from 'multer';

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        cb(null,`public/${req.body.user_id}/personal_documents/`); // this user_id address will be sent from front end
    },

    filename: function(req,file,cb){
        // cb(null,req.body.user_id+'.jpg');
        // cb(null,file.fieldname+'.jpg');
        cb(null,file.originalname);
    }
});

const uploadProfileImage = multer({storage:storage}).single('profile_image');
export { uploadProfileImage }