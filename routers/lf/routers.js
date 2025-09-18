import express from 'express'
const router = new express.Router;

import verifyjwtToken from '../../middlewares/token-middleware.js'
import CustomError from '../../utils/CustomError.js';

import { uploadProfileImage } from '../../utils/upload-profile-picture.js';
import { uploadCaseDocuments } from '../../utils/upload-case-documents.js';
// import { uploadCaseNDA } from '../../utils/upload-case-nda.js';
import { uploadGovtIds } from '../../utils/upload-govt-ids.js';
import { uploadPlaintiffLitigationSignature } from '../../utils/upload-plaintiff-litigation-signature.js';
import { uploadPlaintiffAgreementSignatureMC } from '../../utils/upload-plaintiff-agreement-signature-mc.js';
import { uploadLawyerMCAgreementSignatureMC } from '../../utils/lf-lawyer-mc-agreement-signature.js';

import UserController from '../../controllers/UserController.js';
import AuthenticationController from '../../controllers/AuthenticationController.js';
import PasswordController from '../../controllers/PasswordController.js';
import CaseController from '../../controllers/CaseController.js';
import CategoryController from '../../controllers/CategoryController.js';

import GeneralController from '../../controllers/GeneralController.js';

import BidController from '../../controllers/BidController.js';
import CaseActivityController from '../../controllers/CaseActivityController.js';
import PaymentController from '../../controllers/PaymentController.js';

import newCaseNotification from '../../notifications/new-case-notification.js';
import ChatController from '../../controllers/ChatController.js';
import FavouriteCaseController from '../../controllers/FavouriteCaseController.js';
import { uploadChatDocuments } from '../../utils/upload-chat-documents.js';
import AdminController from '../../controllers/AdminController.js';
import NotificationController from '../../controllers/NotificationController.js';
import PlaintiffController from '../../controllers/PlaintiffController.js';
import ReportsAnalyticsController from '../../controllers/ReportsAnalyticsController.js';
import { uploadCaseNDA } from '../../utils/upload-case-nda.js';
import { uploadPlaintiffLitigationAgreement } from '../../utils/upload-plaintiff-litigation-agreement.js';

router.get('/', (req,res)=>{
    res.send(`<h1 style='text-align:center; margin-top: 10%;'>Welcome to MarketCase Backend</h1>`);
});

router.get('/list-feeses', verifyjwtToken, AdminController.listFeeStructure);

router.post('/signup', UserController.signup);

// router.get('/list-users', verifyjwtToken, UserController.listUsers);
router.post('/list-current-user-information', verifyjwtToken, UserController.listCurrentUserInfo);
router.post('/list-user-information-by-id', verifyjwtToken, UserController.listUserInfoById);
router.put('/update-profile-step1', verifyjwtToken, UserController.updateProfileStep1);
router.put('/update-profile-step2', verifyjwtToken, UserController.updateProfileStep2);
router.put('/update-profile-step3', verifyjwtToken, uploadGovtIds,UserController.updateProfileStep3);
router.put('/update-description', verifyjwtToken, uploadGovtIds,UserController.updateDescription);
router.put('/lf-lawyer-mc-agreement', verifyjwtToken, uploadLawyerMCAgreementSignatureMC,UserController.LFLawyerMCAgreement);

router.put('/update-profile-image', verifyjwtToken, uploadProfileImage,UserController.updateProfileImage);
router.put('/update-password', verifyjwtToken,PasswordController.updatePassword);

router.get('/view-categories', verifyjwtToken, CategoryController.viewCategories);

router.get('/list-document-categories', verifyjwtToken, CategoryController.listDocumentCategories);

router.post('/view-single-faq-question', verifyjwtToken, CaseController.listCaseSingleQuestion);

router.post('/add-case-to-favourites', verifyjwtToken, FavouriteCaseController.addCaseToFavourite);
router.post('/list-favourite-cases', verifyjwtToken, FavouriteCaseController.listAllFavouriteCases);
router.post('/delete-favourite-case', verifyjwtToken, FavouriteCaseController.delCaseToFavourite);
router.post('/list-lf-favourite-cases', verifyjwtToken, CaseController.listLFFavCase);
router.post('/list-lf-bids-on-case', verifyjwtToken, CaseController.listLFBidsOnCase); // This is the final function for List Litigation Bids on Case (listLFBidsOnCase), This will be removed

router.post('/new-case-step1', verifyjwtToken, CaseController.newCaseStep1);
router.get('/list-document-categories', verifyjwtToken, CategoryController.listDocumentCategories);

router.post('/new-case-step2', verifyjwtToken, uploadCaseDocuments, CaseController.newCaseStep2);
router.put('/new-case-step3', verifyjwtToken, CaseController.newCaseStep3);
router.put('/new-case-step4', verifyjwtToken, uploadGovtIds, CaseController.newCaseStep4);

router.post('/add-faq-question', verifyjwtToken, CaseController.addNewCaseQuestion);
router.post('/list-single-faq-question', verifyjwtToken, CaseController.listCaseSingleQuestion);
router.put('/update-single-faq-by-id', verifyjwtToken, CaseController.updateFaqById);
router.delete('/delete-single-faq-by-id', verifyjwtToken, CaseController.deleteFaqById);

router.post('/list-faqs-by-case', verifyjwtToken, CaseController.listFAQsByCase);

router.put('/update-case-step1', verifyjwtToken, CaseController.updateCaseStep1);
router.put('/update-case-step2', verifyjwtToken, uploadCaseDocuments, CaseController.updateCaseStep2);
router.put('/update-case-step3', verifyjwtToken, CaseController.newCaseStep3); // it re-uses the function to update the record
router.put('/update-case-step4', verifyjwtToken, uploadGovtIds, CaseController.newCaseStep4); // it re-uses the function to update the record
router.put('/update-case-step5', verifyjwtToken, uploadPlaintiffAgreementSignatureMC, CaseController.newCaseStep5);

router.put('/publish-case', verifyjwtToken, CaseController.publishCase);

router.post('/add-faq-question', verifyjwtToken, CaseController.addNewCaseQuestion);
router.post('/list-single-faq-question', verifyjwtToken, CaseController.listCaseSingleQuestion);
router.put('/update-single-faq-by-id', verifyjwtToken, CaseController.updateFaqById);
router.delete('/delete-single-faq-by-id', verifyjwtToken, CaseController.deleteFaqById);

router.post('/submit-a-bid', verifyjwtToken, BidController.submitBid);
router.get('/list-compound-type', verifyjwtToken, GeneralController.listCompoundTypes);

router.post('/list-user-cases', verifyjwtToken, CaseController.listUserCases);
router.get('/list-single-user-cases', verifyjwtToken, CaseController.listSingleUserCases);
router.post('/list-single-case-detailed', verifyjwtToken, CaseController.listSingleCaseWithActivity);
router.get('/list-single-case-detailed/:case_id', CaseController.listSingleCase); // for email notifications 
router.post('/list-single-case-detailed-by-case-id', verifyjwtToken, CaseController.listSingleCaseByCaseId);
router.post('/list-bids-by-status', verifyjwtToken, BidController.listBidsByStatus);

router.post('/list-cases-by-status', verifyjwtToken, CaseController.listCasesByStatus);
router.post('/list-cases-by-status1', verifyjwtToken, CaseController.listPlaintiffCasesByStatus);

router.post('/list-user-cases-by-case-status', verifyjwtToken, CaseController.listPlaintiffCasesByCaseStatus);
router.post('/list-user-cases-by-case-status-active', verifyjwtToken, CaseController.listPlaintiffCasesByCaseStatus2); // for active cases
router.post('/list-open-auction-bidding-by-case', verifyjwtToken, CaseController.plaintiffOpenAuctionBiddingByCaseWithPagination);

router.post('/nda', uploadCaseNDA, CaseController.addNDA);

router.post('/change-bid-status', verifyjwtToken, BidController.changeBidStatus);
// router.post('/litigation-agreement', verifyjwtToken, uploadPlaintiffLitigationSignature, BidController.litigationAgreement);
router.post('/litigation-agreement', verifyjwtToken, uploadPlaintiffLitigationAgreement, BidController.litigationAgreement);
// router.post('/change-case-status-by-plaintiff', verifyjwtToken, BidController.changeCaseStatusByPlaintiff);
router.get('/list-litigation-bids-by-filter', verifyjwtToken, BidController.listLitigationBidsByFilter);

router.post('/list-lawyers', verifyjwtToken, PlaintiffController.listLawyer);
router.post('/assign-case-to-lawyer', verifyjwtToken, PlaintiffController.assignLawyer);

// LF Case Management
router.post('/list-lf-cases-by-status', verifyjwtToken, BidController.listLFCasesByStatus);
router.get('/list-chat-users', verifyjwtToken, ChatController.listChatUsers);
// router.get('/list-chat-users2', ChatController.listChatUsers2);
router.post('/add-chat-message', verifyjwtToken, uploadChatDocuments, ChatController.addChatMessage);
router.post('/mark-as-read', verifyjwtToken, ChatController.markAsRead);
router.post('/one-to-one-chat', verifyjwtToken, ChatController.oneToOneChat);
router.get('/list-last-chat', verifyjwtToken, ChatController.listLastChat);

router.post('/add-case-activity', verifyjwtToken, CaseActivityController.addCaseActivity);
router.post('/list-activity-details-by-case', verifyjwtToken, CaseActivityController.listActivityByCase);
router.put('/update-activity-response', verifyjwtToken, CaseActivityController.updateActivityResponse);
router.post('/add-additional-case-details', verifyjwtToken, CaseController.additionCaseDetails);

router.post('/update-notifications', verifyjwtToken, NotificationController.addUpdateNotification);
router.post('/list-notifications-by-id', verifyjwtToken, NotificationController.listNotificationById);
router.post('/list-new-notifications', verifyjwtToken, NotificationController.listNewNotifications);
router.post('/notification-checked', verifyjwtToken, NotificationController.updateNotificationStatus);

router.get('/list-daily-active-users', verifyjwtToken, ReportsAnalyticsController.listDailyActiveUsers);
router.get('/list-new-users-registered', verifyjwtToken, ReportsAnalyticsController.listNewRegisteredUsers);
router.post('/list-user-profile-approval-time', ReportsAnalyticsController.userProfileApprovalTime); // common for Lawyer / LF
router.get('/min-max-avg-fee', verifyjwtToken, ReportsAnalyticsController.minMaxLFFeeByCaseType); // common for Lawyer (in Next Phase) / LF (in 1st Phase)
router.get('/percentage-bids-bon-by-lfs', verifyjwtToken, ReportsAnalyticsController.percentageBidsWonByLFs); // common for Lawyer (in Next Phase) / LF (in 1st Phase)
router.get('/avg-interest-rate-bid-by-lfs', verifyjwtToken, ReportsAnalyticsController.avgInterestRateBidByLfs); // common for Lawyer (in Next Phase) / LF (in 1st Phase)
router.get('/avg-time-lf-auction-agreement', ReportsAnalyticsController.avgTimeLFAuctionAgreement); //   common for Lawyer (in Next Phase) / LF (in 1st Phase)
router.get('/percentage-bid-won-by-lf', ReportsAnalyticsController.percentageBidWonByLF); //   common for Lawyer (in Next Phase) / LF (in 1st Phase)

router.post('/lf-payment', verifyjwtToken, PaymentController.createPayment);
router.get('/check-notification', newCaseNotification.sendNewCaseNotification);

router.all('*', (req,res,next) => {
    const err = new CustomError('the route you are trying to access not found', 404);
    let user_errors = {};
    user_errors.page_not_found  = [err.message];
    next(res.status(404).json({'success':'false','error':'error occurred','errors':user_errors}));
});

export default router;