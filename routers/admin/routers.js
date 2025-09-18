import express from 'express'
const router = new express.Router;

import verifyjwtToken from '../../middlewares/token-middleware.js'
import CustomError from '../../utils/CustomError.js';

// import passport from 'passport';

import { uploadProfileImage } from '../../utils/upload-profile-picture.js';
import { uploadGovtIds } from '../../utils/upload-govt-ids.js';

import UserController from '../../controllers/UserController.js';
import AuthenticationController from '../../controllers/AuthenticationController.js';
import PasswordController from '../../controllers/PasswordController.js';
import CaseController from '../../controllers/CaseController.js';
import CategoryController from '../../controllers/CategoryController.js';
import wholeSeeder from '../../seeders/wholeSeeder.js';
import GeneralController from '../../controllers/GeneralController.js';
import HelpAndSupportController from '../../controllers/HelpAndSupportController.js';
import GeneralFAQsController from '../../controllers/GeneralFAQsController.js';
import BidController from '../../controllers/BidController.js';
import newCaseNotification from '../../notifications/new-case-notification.js';
import FavouriteCaseController from '../../controllers/FavouriteCaseController.js';
import PaymentController from '../../controllers/PaymentController.js';
import AdminController from '../../controllers/AdminController.js';
import NotificationController from '../../controllers/NotificationController.js';
import ReportsAnalyticsController from '../../controllers/ReportsAnalyticsController.js';

router.get('/', (req,res)=>{
    res.send(`<h1 style='text-align:center; margin-top: 10%;'>Welcome to MarketCase Backend</h1>`);
});

router.get('/seed', wholeSeeder.wholeSeeder);

router.post('/add-help-and-support', verifyjwtToken, HelpAndSupportController.addHelpAndSupport);
router.put('/update-help-and-support/:id', verifyjwtToken, HelpAndSupportController.updateHelpAndSupport);
router.delete('/delete-help-and-support/:id', verifyjwtToken, HelpAndSupportController.deleteHelpAndSupport);
router.post('/list-all-help-and-support', verifyjwtToken, HelpAndSupportController.listAllHelpAndSupportWithPagination);
router.post('/list-single-help-and-support', HelpAndSupportController.listSingleHelpAndSupportBySearch);
router.get('/list-single-help-and-support/:id', HelpAndSupportController.listSingleHelpAndSupportById);
router.put('/update-content-feed-back/:id', HelpAndSupportController.updateContentFeedBack); // This URL must be changed in fronend as well

router.get('/list-all-general-faq-categories', GeneralFAQsController.listAllGeneralCategories);
router.get('/list-all-general-faq-by-categories/:category_id', GeneralFAQsController.listAllGeneralFaqsByCategory);
router.post('/list-all-general-faqs-admin', GeneralFAQsController.listGeneralFAQsAdmin);
router.delete('/delete-single-faq-by-id', verifyjwtToken, CaseController.deleteFaqById);

router.post('/add-general-faq', GeneralFAQsController.addGeneralFaq);
router.put('/update-general-faq/:id', GeneralFAQsController.updateGeneralFaq);
router.delete('/delete-single-general-faq/:id', GeneralFAQsController.deleteSingleGeneralFaq);

router.post('/login', AuthenticationController.login);
router.post('/forgot-password', PasswordController.forgotPasswordRequest);
router.post('/update-password/:code', PasswordController.updatePassword);
router.put('/update-profile-image', verifyjwtToken, uploadProfileImage,UserController.updateProfileImage);
router.put('/update-password', verifyjwtToken,PasswordController.updatePassword);
router.put('/update-profile-step1', verifyjwtToken, UserController.updateProfileStep1);
router.put('/update-profile-step2', verifyjwtToken, UserController.updateProfileStep2);
router.put('/update-profile-step3', verifyjwtToken, uploadGovtIds,UserController.updateProfileStep3);


router.post('/list-users', verifyjwtToken, UserController.listUsers);
router.post('/list-current-user-information', verifyjwtToken, UserController.listCurrentUserInfo);

router.post('/list-user-information-by-id', verifyjwtToken, UserController.listUserInfoById);
router.put('/change-user-status', verifyjwtToken, UserController.updateUserStatus);
router.put('/change-user-status1', verifyjwtToken, AdminController.approveDisApproveUser);
router.put('/approve-profile', verifyjwtToken, UserController.approveProfile);

// General Categories
router.post('/add-category', verifyjwtToken, CategoryController.addCategory);
router.get('/view-categories', CategoryController.viewCategories);

// MC Feeses
router.post('/add-fee', verifyjwtToken, AdminController.addMCFee);
router.get('/list-feeses', verifyjwtToken, AdminController.listFeeStructure);
router.put('/update-fee', verifyjwtToken, AdminController.updateMCFee);

router.post('/update-notifications', verifyjwtToken, NotificationController.addUpdateNotification);
router.post('/list-notifications-by-id', verifyjwtToken, NotificationController.listNotificationById);
router.post('/list-new-notifications', verifyjwtToken, NotificationController.listNewNotifications);
router.post('/notification-checked', verifyjwtToken, NotificationController.updateNotificationStatus);

router.post('/list-all-cases', verifyjwtToken, AdminController.listAllCases);
router.post('/delete-case', AdminController.deleteCaseById);
router.post('/disable-case', AdminController.disableCaseById);
router.post('/list-draft-cases', verifyjwtToken, CaseController.listDraftCase);

router.get('/list-user-cases', verifyjwtToken, CaseController.listUserCases); // for LF
router.get('/list-single-user-cases', verifyjwtToken, CaseController.listSingleUserCases);
router.post('/list-single-case-detailed', verifyjwtToken, CaseController.listSingleCaseWithActivity);
router.get('/list-single-case-detailed/:case_id', CaseController.listSingleCase); // for email notifications 

router.post('/list-cases', verifyjwtToken, AdminController.listCaseWithBids);
router.post('/list-bids-on-cases', verifyjwtToken, AdminController.listBidsOnCase);

router.get('/list-litigation-bids-by-filter', verifyjwtToken, BidController.listLitigationBidsByFilter);

router.get('/list-compound-type', verifyjwtToken, GeneralController.listCompoundTypes);
router.post('/list-single-case-detailed-by-case-id', verifyjwtToken, CaseController.listSingleCaseByCaseId);

// Notifications
router.post('/update-notifications', verifyjwtToken, NotificationController.addUpdateNotification);
router.post('/list-notifications-by-id', verifyjwtToken, NotificationController.listNotificationById);
router.get('/list-new-notifications', verifyjwtToken, NotificationController.listNewNotifications);
router.post('/notification-checked', verifyjwtToken, NotificationController.updateNotificationStatus);

// Payments
router.post('/list-payments', PaymentController.listPayments);
router.get('/list-stripe-payments', verifyjwtToken, PaymentController.listStripePayments);

// Reports / Analytics
router.get('/list-daily-active-users', verifyjwtToken, ReportsAnalyticsController.listDailyActiveUsers);
router.get('/list-new-users-registered', verifyjwtToken, ReportsAnalyticsController.listNewRegisteredUsers);
router.get('/list-new-cases-registered', verifyjwtToken, ReportsAnalyticsController.listCaseCreated);
router.get('/list-user-profile-approval-time', verifyjwtToken, ReportsAnalyticsController.userProfileApprovalTime);
router.get('/list-short-listed-lfs', verifyjwtToken, ReportsAnalyticsController.listShortListedLFs);
router.post('/list-contact-us', verifyjwtToken, AdminController.listContactUs);

router.post('/list-user-with-pending-status', verifyjwtToken, AdminController.listUserWithPendingStatus);
router.post('/list-no-users-by-role', verifyjwtToken, AdminController.ListNoOfUsersByRole);
router.post('/list-subscribed', AdminController.listSubscribed);


router.get('/check-notification', newCaseNotification.sendNewCaseNotification);

router.all('*', (req,res,next) => {
    const err = new CustomError('the route you are trying to access not found', 404);
    let user_errors = {};
    user_errors.page_not_found  = [err.message];
    next(res.status(404).json({'success':'false','error':'error occurred','errors':user_errors}));
});

export default router;