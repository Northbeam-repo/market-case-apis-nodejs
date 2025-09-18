import { generate, count } from "random-words";
import bcrypt from 'bcrypt';
import db from "../models/config.js";

import fs, { readdirSync } from 'fs';
import node_path from "path";
const dir_path = 'public/';
const __dirname = new URL('.', import.meta.url).pathname;

const Category = db.Category;
const Users = db.Users;
const UserProfileDetail = db.UserProfileDetail;
const DocumentCategory = db.DocumentCategory;
const GeneralFaqsCategory = db.GeneralFaqsCategory;
const GeneralFaq = db.GeneralFaq;
const HelpAndSupport = db.HelpAndSupport;
const CompoundType = db.CompoundType;
const State = db.State;
const FeeStructure = db.FeeStructure;

export default {
    wholeSeeder: async (req,res) => {
        try{

            let check_if_available = await FeeStructure.findOne();
            if(check_if_available){
                res.status(422).json({'success':'false','message':'database has already been seeded.....'});
                return;
            }

            await FeeStructure.create({
                lf_fee_amount:'0',
                lawyer_fee_amount:'0'
            });

            let StatesPayload = [
                { name: 'Alabama'},
                { name: 'Alaska'},
                { name: 'Arizona'},
                { name: 'Arkansas'},
                { name: 'California'},
                { name: 'Colorado'},
                { name: 'Connecticut'},
                { name: 'Delaware'},
                { name: 'Florida'},
                { name: 'Georgia'},
                { name: 'Hawaii'},
                { name: 'Idaho'},
                { name: 'Illinois'},
                { name: 'Indiana'},
                { name: 'Iowa'},
                { name: 'Kansas'},
                { name: 'Kentucky'},
                { name: 'Louisiana'},
                { name: 'Maine'},
                { name: 'Maryland'},
                { name: 'Massachusetts'},
                { name: 'Michigan'},
                { name: 'Minnesota'},
                { name: 'Mississippi'},
                { name: 'Missouri'},
                { name: 'Montana'},
                { name: 'Nebraska'},
                { name: 'Nevada'},
                { name: 'New Hampshire'},
                { name: 'New Jersey'},
                { name: 'New Mexico'},
                { name: 'New York'},
                { name: 'North Carolina'},
                { name: 'North Dakota'},
                { name: 'Ohio'},
                { name: 'Oklahoma'},
                { name: 'Oregon'},
                { name: 'Pennsylvania'},
                { name: 'Rhode Island'},
                { name: 'South Carolina'},
                { name: 'South Dakota'},
                { name: 'Tennessee'},
                { name: 'Texas'},
                { name: 'Utah'},
                { name: 'Vermont'},
                { name: 'Virginia'},
                { name: 'Washington'},
                { name: 'West Virginia'},
                { name: 'Wisconsin'},
                { name: 'Wyoming' }
            ];

            await State.bulkCreate(StatesPayload);

            let CategoryPayload = [
                {"name":"Personal Injury"},
                {"name":"Family Law"},
                {"name":"Criminal Law"},
                {"name":"Employment Law"},
                {"name":"Real Estate Law"},
                {"name":"Intellectual Property Law"},
                {"name":"Business Law"},
                {"name":"Environmental Law"},
                {"name":"Immigration Law"},
                {"name":"Estate Planning"},
                {"name":"Bankruptcy Law"},
                {"name":"Contract Law"},
                {"name":"Insurance Law"},
                {"name":"Civil Rights Law"},
                {"name":"Medical Malpractice"},
                {"name":"Product Liability"},
                {"name":"Workers' Compensation"},
                {"name":"Tax Law"},
                {"name":"Traffic Violations"},
                {"name":"Landlord-Tenant Disputes"},
                {"name":"Consumer Protection"},
                {"name":"Divorce"},
                {"name":"Child Custody"},
                {"name":"Adoption"},
                {"name":"Wills and Probate"},
                {"name":"Harassment and Discrimination"},
                {"name":"Personal Bankruptcy"},
                {"name":"Debt Collection"},
                {"name":"Class Action Lawsuits"}
            ]

            await Category.bulkCreate(CategoryPayload);

            let DocumentCategoryPayload = [
                {name: 'Police Report'},
                {name: 'Bills'},
                {name: 'Receipt'},
                {name: 'Medical Document'},
                {name: 'Communication'}
            ];

            await DocumentCategory.bulkCreate(DocumentCategoryPayload);

            let general_faqs_categories_payload = [
                {name: 'Getting Started'},
                {name: 'Case Submission'},
                {name: 'Bidding Process'},
                {name: 'Litigation Finance'},
                {name: 'Notifications'},
                {name: 'Security and Privacy'},
                {name: 'Trouble Shooting'},
                {name: 'Account Management'},
                {name: 'Feedback and Ratings'},
                {name: 'Terms and Conditions'},
            ];
            await GeneralFaqsCategory.bulkCreate(general_faqs_categories_payload);

            let general_faqs_payload = [
                {question:'General FAQ Question 1',answer:'General FAQ Answer 1',faq_category_id:1},
                {question:'General FAQ Question 2',answer:'General FAQ Answer 2',faq_category_id:1},
                {question:'General FAQ Question 3',answer:'General FAQ Answer 3',faq_category_id:1},
                {question:'General FAQ Question 4',answer:'General FAQ Answer 4',faq_category_id:2},
                {question:'General FAQ Question 5',answer:'General FAQ Answer 5',faq_category_id:2},
                {question:'General FAQ Question 6',answer:'General FAQ Answer 6',faq_category_id:3},
                {question:'General FAQ Question 7',answer:'General FAQ Answer 7',faq_category_id:3},
                {question:'General FAQ Question 8',answer:'General FAQ Answer 8',faq_category_id:4},
                {question:'General FAQ Question 9',answer:'General FAQ Answer 9',faq_category_id:4},
                {question:'General FAQ Question 10',answer:'General FAQ Answer 10',faq_category_id:4},
                {question:'General FAQ Question 11',answer:'General FAQ Answer 11',faq_category_id:5},
                {question:'General FAQ Question 12',answer:'General FAQ Answer 12',faq_category_id:5}
            ]
            await GeneralFaq.bulkCreate(general_faqs_payload);

            let userPayload = {
                name:'Admin',
                email: 'admin@marketcase.com',
                password: await bcrypt.hash('Password@1',10),
                email_verified_at: Date.now(),
                user_type: 'admin',
                status: 'approved',
                verification_code: '123456'
            }
            let result = await Users.create(userPayload);

            fs.mkdir(dir_path+result.id,
                { recursive: true },
                (err) => {
                    if (err) {
                        return console.error(err);
                    }
                });
                
                fs.mkdir(dir_path+result.id+'/personal_documents',{ recursive:true },
            (err) => {
                if (err) {
                    return console.error(err);
                }
            });

            await UserProfileDetail.create({
                first_name: 'Admin First Name',
                middle_name: 'Admin Middle Name',
                last_name: 'Admin Last Name',
                profile_completion_percentage: 100,
                user_id: result.id
            }).then((response)=>{
                res.status(200).json(`Databse seeded....`);
            }).catch((error)=>{
                res.status(500).json(error.message);
                return;
            });

            let compound_type_payload = [
                {compound_type:'Quarterly'},
                {compound_type:'Monthly'},
                {compound_type:'Half Yearly'},
                {compound_type:'Yearly'}
            ];
            await CompoundType.bulkCreate(compound_type_payload);

            const help_and_support_payload = [
                {
                    heading: "Account Management",
                    description: "<p>Discover how to manage your profile, settings, and <br /> account preferences seamlessly.</p>"
                },
                {
                    heading: "Market Navigation",
                    description: "<p>Navigate through the marketplace efficiently with our user-friendly guide and tips.</p>"
                },
                {
                    heading: "Case Submission",
                    description: "<p>Submit legal cases effortlessly. Follow our step-by-step guide for optimal efficiency.</p>"
                },
                {
                    heading: "Bidding Process",
                    description: "<p>Master the art of bidding. Understand the nuances and maximize your success.</p>"
                },
                {
                    heading: "Troubleshooting",
                    description: "<p>Encountering issues? Find solutions to common problems with our troubleshooting guide.</p>"
                },
                {
                    heading: "Others",
                    description: "<p>Some other content.</p>"
                },
            ]
            
            await HelpAndSupport.bulkCreate(help_and_support_payload);
            // const help_and_support_result = await HelpAndSupport.bulkCreate(help_and_support_payload);
            // res.status(201).json(help_and_support_result);
            // return help_and_support_payload;



        } catch (error) {
            res.status(500).json(error.message);
            return;
        }

    }
}