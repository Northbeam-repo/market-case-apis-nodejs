import multer from 'multer';

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        console.log(`public/${req.body.user_id}/personal_documents/`);
        // cb(null,`public/dev.ali.artech@gmail.com/personal_documents/1/`); // this user_id address will be sent from front end
        cb(null,`public/${req.body.user_id}/personal_documents/`); // this case_poster_id address will be sent from front end
    },

    filename: function(req,file,cb){    
        cb(null,`user_mc_agreement_signature_${file.originalname}`);
    }
});

const uploadLawyerMCAgreementSignatureMC = multer({storage:storage}).any();
export { uploadLawyerMCAgreementSignatureMC }