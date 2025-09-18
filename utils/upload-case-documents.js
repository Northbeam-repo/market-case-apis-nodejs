import multer from 'multer';

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        console.log(`mydir/${req.body.user_id}/case_documents/${req.body.case_id}/`);
        cb(null,`public/${req.body.user_id}/case_documents/${req.body.case_id}/`); // this user_id address will be sent from front end
    },

    filename: function(req,file,cb){    
        cb(null,file.originalname);
    }
});

// const uploadCaseDocuments = multer({storage:storage}).any('case_documents',3);
const uploadCaseDocuments = multer({
    storage,
    limits: {
        // fileSize: 20000000 // 20MB
        fileSize: 90000000 // 90MB
    }
}).any();
export { uploadCaseDocuments }