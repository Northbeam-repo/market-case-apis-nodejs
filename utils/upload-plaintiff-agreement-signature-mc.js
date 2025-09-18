import multer from 'multer';

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        cb(null,`public/${req.body.case_poster_id}/case_documents/${req.body.case_id}/`); // this case_poster_id address will be sent from front end
    },

    filename: function(req,file,cb){    
        cb(null,`mc_agreement_signature_${file.originalname}`);
    }
});

const uploadPlaintiffAgreementSignatureMC = multer({storage:storage}).any();
export { uploadPlaintiffAgreementSignatureMC }