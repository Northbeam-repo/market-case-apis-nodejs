import multer from 'multer';

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        console.log(`public/${req.body.case_poster_id}/case_documents/${req.body.case_id}/`);
        // cb(null,`public/dev.ali.artech@gmail.com/case_documents/1/`); // this case_poster_id address will be sent from front end
        cb(null,`public/${req.body.case_poster_id}/case_documents/${req.body.case_id}/`); // this case_poster_id address will be sent from front end
    },

    filename: function(req,file,cb){    
        cb(null,`mc_agreement_signature_${file.originalname}`);
    }
});

const uploadPlaintiffAgreementSignatureMC = multer({storage:storage}).any();
export { uploadPlaintiffAgreementSignatureMC }