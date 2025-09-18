import multer from 'multer';

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        console.log(`public/${req.body.user_id}/personal_documents/`);
        cb(null,`public/${req.body.user_id}/personal_documents/`); // this user_id address will be sent from front end
    },
    
    filename: function(req,file,cb){
        console.log(file.fieldname+'.jpg');
        cb(null,file.fieldname+'.jpg');
    }
});

const uploadGovtIds = multer({storage:storage}).any();
export { uploadGovtIds }