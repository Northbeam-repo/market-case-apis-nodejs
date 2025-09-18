import multer from 'multer';

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        console.log(`mydir/${req.body.plaintiff_id}/case_documents/${req.body.case_id}/`);
        cb(null,`public/${req.body.plaintiff_id}/case_documents/${req.body.case_id}/`); // this plaintiff_id address will be sent from front end
    },

    filename: function(req,file,cb){    
        cb(null,file.originalname);
    }
});

// const uploadCaseDocuments = multer({storage:storage}).any('case_documents',3);
const uploadCaseNDA = multer({
    storage,
    limits: {
        fileSize: 20000000 // 20MB
    }
}).any();
export { uploadCaseNDA }