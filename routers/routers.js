import express from 'express'
const router = new express.Router;

import UserController from '../controllers/UserController.js';
import AuthenticationController from '../controllers/AuthenticationController.js';
import PasswordController from '../controllers/PasswordController.js';

import wholeSeeder from '../seeders/wholeSeeder.js';
import GeneralController from '../controllers/GeneralController.js';
import HelpAndSupportController from '../controllers/HelpAndSupportController.js';
import GeneralFAQsController from '../controllers/GeneralFAQsController.js';
import CategoryController from '../controllers/CategoryController.js';
import ChatController from '../controllers/ChatController.js';
import verifyjwtToken from '../middlewares/token-middleware.js';


router.get('/', (req,res)=>{
    res.send(`<h1 style='text-align:center; margin-top: 10%;'>Welcome to MarketCase Backend</h1>`);
});

router.get('/seed', wholeSeeder.wholeSeeder);
router.post('/contact-us', GeneralController.addContactUs);
router.post('/subscribe', GeneralController.subscribe);

router.get('/list-all-states', GeneralController.listStates);

router.post('/list-all-help-and-support', HelpAndSupportController.listAllHelpAndSupportWithPagination);
router.post('/list-single-help-and-support', HelpAndSupportController.listSingleHelpAndSupportBySearch);
router.get('/list-single-help-and-support/:id', HelpAndSupportController.listSingleHelpAndSupportById);
router.put('/update-content-feed-back/:id', HelpAndSupportController.updateContentFeedBack); // This URL must be changed in fronend as well

router.get('/list-all-general-faq-categories', GeneralFAQsController.listAllGeneralCategories);
router.get('/list-all-general-faq-by-categories/:category_id', GeneralFAQsController.listAllGeneralFaqsByCategory);
router.get('/list-all-general-faqs', GeneralFAQsController.listAllGeneralFaqs);

router.post('/verify-account', UserController.verifyAccount);
router.post('/resend-verification-code', UserController.resendVerificationCode);

router.post('/login', AuthenticationController.login);
router.post('/forgot-password', PasswordController.forgotPasswordRequest);
router.post('/update-password/:code', PasswordController.updatePassword);

router.get('/view-categories', CategoryController.viewCategories);

router.get('/list-chat-users', ChatController.listChatUsers);
router.post('/add-chat-message', verifyjwtToken, ChatController.addChatMessage);

export default router;