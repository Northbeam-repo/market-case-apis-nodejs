import express from 'express'
const router = new express.Router;

import verifyjwtToken from '../../middlewares/token-middleware.js';
import CustomError from '../../utils/CustomError.js';

import { uploadProfileImage } from '../../utils/upload-profile-picture.js';
import { uploadCaseDocuments } from '../../utils/upload-case-documents.js';
import { uploadGovtIds } from '../../utils/upload-govt-ids.js';
import { uploadPlaintiffLitigationSignature } from '../../utils/upload-plaintiff-litigation-signature.js';
import { uploadPlaintiffAgreementSignatureMC } from '../../utils/upload-plaintiff-agreement-signature-mc.js';

import UserController from '../../controllers/UserController.js';
import PasswordController from '../../controllers/PasswordController.js';
import CaseController from '../../controllers/CaseController.js';
import CategoryController from '../../controllers/CategoryController.js';
import BidController from '../../controllers/BidController.js';
import CaseActivityController from '../../controllers/CaseActivityController.js';
import newCaseNotification from '../../notifications/new-case-notification.js';
import ChatController from '../../controllers/ChatController.js';
import { uploadChatDocuments } from '../../utils/upload-chat-documents.js';
import GeneralController from '../../controllers/GeneralController.js';
import checkEligibility from '../../utils/check-eligibility.js';
import AdminController from '../../controllers/AdminController.js';
import NotificationController from '../../controllers/NotificationController.js';
import PlaintiffController from '../../controllers/PlaintiffController.js';
import ReportsAnalyticsController from '../../controllers/ReportsAnalyticsController.js';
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

router.put('/update-profile-image', verifyjwtToken, uploadProfileImage,UserController.updateProfileImage);
router.put('/update-password', verifyjwtToken,PasswordController.updatePassword);

router.get('/view-categories', CategoryController.viewCategories);

router.post('/new-case-step1', verifyjwtToken, CaseController.newCaseStep1);
router.get('/list-document-categories', verifyjwtToken, CategoryController.listDocumentCategories);

router.post('/new-case-step2', uploadCaseDocuments, CaseController.newCaseStep2);
router.put('/new-case-step3', verifyjwtToken, CaseController.newCaseStep3);
router.put('/new-case-step4', verifyjwtToken, uploadGovtIds, CaseController.newCaseStep4);

router.post('/add-faq-question', CaseController.addNewCaseQuestion);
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
router.post('/list-draft-cases', verifyjwtToken, CaseController.listDraftCase);
router.get('/list-compound-type', verifyjwtToken, GeneralController.listCompoundTypes);

router.get('/list-user-cases', verifyjwtToken, CaseController.listUserCases);
// router.post('/list-single-user-cases', verifyjwtToken, CaseController.listSingleUserCases);
router.get('/list-single-user-cases', verifyjwtToken, CaseController.listSingleUserCases);
router.post('/list-single-case-detailed', verifyjwtToken, CaseController.listSingleCaseWithActivity);
router.post('/list-single-case-detailed-by-case-id', verifyjwtToken, CaseController.listSingleCaseByCaseId);

router.get('/list-single-case-detailed/:case_id', CaseController.listSingleCase); // for email notifications 

router.post('/list-cases-by-status', verifyjwtToken, CaseController.listCasesByStatus);
router.post('/list-plaintiff-cases-by-status', verifyjwtToken, CaseController.listPlaintiffCasesByStatus);

router.post('/list-user-cases-by-case-status', verifyjwtToken, CaseController.listPlaintiffCasesByCaseStatus);
router.post('/list-user-cases-by-case-status-active', verifyjwtToken, CaseController.listPlaintiffCasesByCaseStatus2); // for active cases
router.post('/list-open-auction-bidding-by-case', verifyjwtToken, CaseController.plaintiffOpenAuctionBiddingByCaseWithPagination);
router.post('/list-lf-bids-on-case', verifyjwtToken, CaseController.listLFBidsOnCase); // This is the final function for List Litigation Bids on Case (listLFBidsOnCase), This will be removed
router.post('/list-lf-favourite-cases', verifyjwtToken, CaseController.listLFBidsOnCase);

router.post('/change-bid-status', verifyjwtToken, BidController.changeBidStatus);
// router.post('/litigation-agreement', verifyjwtToken, uploadPlaintiffLitigationSignature, BidController.litigationAgreement);
router.post('/litigation-agreement', verifyjwtToken, uploadPlaintiffLitigationAgreement, BidController.litigationAgreement);
// router.post('/change-case-status-by-plaintiff', verifyjwtToken, BidController.changeCaseStatusByPlaintiff);
router.get('/list-litigation-bids', verifyjwtToken, BidController.listLitigationBids); // This will be removed, the final function for List Litigation Bids on Case (listLFBidsOnCase)
router.post('/list-litigation-bids-by-filter', verifyjwtToken, BidController.listLitigationBidsByFilter);

router.get('/list-chat-users', ChatController.listChatUsers);
// router.get('/list-chat-users2', ChatController.listChatUsers2);
router.post('/add-chat-message', verifyjwtToken, uploadChatDocuments, ChatController.addChatMessage);
router.post('/mark-as-read', verifyjwtToken, ChatController.markAsRead);
router.post('/one-to-one-chat', verifyjwtToken, ChatController.oneToOneChat);
router.get('/list-last-chat', verifyjwtToken, ChatController.listLastChat);

router.post('/add-case-activity', verifyjwtToken, CaseActivityController.addCaseActivity);
router.post('/list-activity-details-by-case', CaseActivityController.listActivityByCase);
router.put('/update-activity-response', verifyjwtToken, CaseActivityController.updateActivityResponse);
router.post('/add-additional-case-details', verifyjwtToken, CaseController.additionCaseDetails);

router.post('/update-notifications', verifyjwtToken, NotificationController.addUpdateNotification);
router.post('/list-notifications-by-id', verifyjwtToken, NotificationController.listNotificationById);
router.post('/list-new-notifications', verifyjwtToken, NotificationController.listNewNotifications);
router.post('/notification-checked', verifyjwtToken, NotificationController.updateNotificationStatus);

router.get('/list-daily-active-users', verifyjwtToken, ReportsAnalyticsController.listDailyActiveUsers);
router.get('/list-new-users-registered', verifyjwtToken, ReportsAnalyticsController.listNewRegisteredUsers);
router.get('/list-new-cases-registered', verifyjwtToken, ReportsAnalyticsController.listCaseCreated);
router.get('/list-short-listed-lfs', verifyjwtToken, ReportsAnalyticsController.listShortListedLFs);
router.get('/list_no_users_not_upload_case', ReportsAnalyticsController.listNoUsersNotUploadCase); // 5th
router.get('/avg-time-profile-case', ReportsAnalyticsController.avgTimeProfileToCase); // 3rd

router.post('/list-lawyers', verifyjwtToken, PlaintiffController.listLawyer);
router.post('/assign-case-to-lawyer', verifyjwtToken, PlaintiffController.assignLawyer);


router.get('/check-notification', newCaseNotification.sendNewCaseNotification);
router.get('/check-percentage', checkEligibility.checkProfilePercentage);


router.all('*', (req,res,next) => {
    const err = new CustomError('the route you are trying to access not found', 404);
    let user_errors = {};
    user_errors.page_not_found  = [err.message];
    next(res.status(404).json({'success':'false','error':'error occurred','errors':user_errors}));
});

export default router;