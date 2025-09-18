import { Sequelize,DataTypes } from "sequelize";
import dotenv from 'dotenv';
dotenv.config();
import SequelizePaginate from "sequelize-paginate";

const sequelize = new Sequelize(
    process.env.DATABASE,
    'root',
    process.env.PASSWORD,
    {
        host: process.env.HOST,
        dialect: process.env.DIALECT,
        logging: false
    }
);

sequelize.authenticate().then(()=>{
    console.log(`DB Connected.....`);
}).catch((error)=>{
    console.log(error);
});

sequelize.sync({ alter:true }).then((response) => {
// sequelize.sync({ force: false }).then((response) => {
    console.log('all tables created successfully!');
}).catch((error) => {
    console.error('Unable to create table : ', error);
});


// export {sequelize}
//  Models

const Category = sequelize.define("categories", {
    name: {
        type: DataTypes.STRING
    }
});

const DocumentCategory = sequelize.define("document_categories", {
    name: {
        type: DataTypes.STRING
    }
});

const Contact = sequelize.define("contacts",{

    name: {
        type: DataTypes.STRING,
        allowNull: false
    },

    email: {
        type: DataTypes.STRING,
        validate: {
            isEmail:{
                msg:'invalid email format'
            }
        }  
    },

    phone_no: {
        type: DataTypes.STRING,
        allowNull: true
    },

    message: {
        type: DataTypes.TEXT,
        allowNull: false
    }

});

const Subscribe = sequelize.define('subscribes',{
    email: {
        type: DataTypes.STRING,
        validate: {
            isEmail:{
                msg:'invalid email format'
            }
        },
        allowNull: false,
        unique: true 
    },
});


const HelpAndSupport = sequelize.define('help_and_supports',{
    
    heading: {
        type: DataTypes.STRING,
        allowNull: false
    },

    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    helpful: {
        type: DataTypes.INTEGER,
    },

    not_helpful: {
        type: DataTypes.INTEGER,
    }

});

const GeneralFaqsCategory = sequelize.define('general_faqs_categories',{
    name: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

const GeneralFaq = sequelize.define('general_faq',{
    question: {
        type: DataTypes.STRING,
        allowNull: false
    },

    answer: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    faq_category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model:'general_faqs_categories',
            key: 'id'
        }
    }

});

const State = sequelize.define("states", {
    name: {
        type: DataTypes.STRING
    }
});

const Users = sequelize.define("users", {
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    
    email: {
      type: DataTypes.STRING,
      validate: {
        isEmail:{
            msg:'invalid email format.....'
        }
    },
      allowNull: false,
      unique: true
    },

    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },

    email_verified_at: {
      type: DataTypes.DATE,
    },

    user_type: {
        type: DataTypes.ENUM('admin','plaintiff','lawyer','litigation_firm'),
        allowNull: false,
        validate: {
            isIn: { 
                args: [['admin','plaintiff','lawyer','litigation_firm']],
                msg: "Wrong user type, allowed user types are => admin,plaintiff.lawyer,litigation_firm"
            }
        }
    },

    // status: {
    //   type: DataTypes.ENUM({
    //     values: ['approved','pending','blocked']
    //   }),
    //   allowNull: false,
    //   defaultValue: 'approved'
    // },

    status: {
      type: DataTypes.ENUM({
        values: ['approved','pending','blocked','unblocked']
      }),
      allowNull: false,
      defaultValue: 'pending'
    },

    verification_code: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    reg_month: {
        type: DataTypes.INTEGER
    },

    reg_at:{
        type:DataTypes.DATE,
        allowNull:true
    },

    approved_at:{
        type:DataTypes.DATE,
        allowNull:true
    }
 });

 const UserProfileDetail = sequelize.define('user_profile_details',{
    first_name: {
        type: DataTypes.STRING
    },
    
    middle_name: {
        type: DataTypes.STRING
    },
    
    last_name: {
        type: DataTypes.STRING
    },

    about: {
        type: DataTypes.TEXT
    },

    dob: {
        type: DataTypes.DATEONLY
    },

    gender: {
        type: DataTypes.ENUM({
                values: ['m', 'f','o','prefer not to answer']
            })
        },
        
    ethnicity: {
        type: DataTypes.STRING
    },

    marital_status: {
        type: DataTypes.STRING
    },
    
    profile_image: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    
    firm_name: {
        type: DataTypes.STRING
    },
    
    firm_address: {
        type: DataTypes.STRING
    },

    firm_phone_number: {
        type: DataTypes.STRING
    },

    firm_email: {
        type: DataTypes.STRING
    },
    
    bar_addmitance_date: {
        type: DataTypes.DATEONLY
    },

    bar_certificate: {
        type: DataTypes.STRING
    },

    url: {
        type: DataTypes.STRING
    },
    
    street: {
        type: DataTypes.STRING
    },

    house: {
        type: DataTypes.STRING
    },

    city: {
        type: DataTypes.STRING
    },

    // state: {
    //     type: DataTypes.INTEGER,
    //     references: {
    //         model: 'states',
    //         key: 'id'
    //     }
    // },

    state: {
        type: DataTypes.STRING,
    },

    zip_code: {
        type: DataTypes.INTEGER
    },

    country_region: {
        type: DataTypes.STRING
    },
    
    id_type: {
        type: DataTypes.STRING
    },

    id_front: {
        type: DataTypes.STRING
    },

    id_back: {
        type: DataTypes.STRING
    },

    lf_lawyer_mc_agreement_doc: {
        type: DataTypes.STRING
    },

    mc_agreement_signature: {
        type: DataTypes.STRING
    },

    agreement_date: {
        type: DataTypes.STRING
    },

    mc_lf_lawyer_agreement: {
        type: DataTypes.STRING
    },

    phone_number: {
        type: DataTypes.STRING
    },

    occupation: {
        type: DataTypes.STRING
    },

    employer: {
        type: DataTypes.STRING
    },

    profile_completion_percentage: {
        type: DataTypes.INTEGER,
        defaultValue: 30
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    }

 });

 const LawyerBarRegistration = sequelize.define('lawyer_bar_registrations',{
    
    month: {
        type: DataTypes.STRING
    },

    day: {
        type: DataTypes.STRING
    },

    year: {
        type: DataTypes.STRING
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    state_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'states',
            key: 'id'
        }
    }

 });

 const ForgotPassword = sequelize.define("forgot_password", {
    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model:'users',
            key:'id'
        }
    },

    otp: {
        type: DataTypes.STRING,
        allowNull: false
    },

    active: {
        type: DataTypes.ENUM({
            values:['0','1']
        }),
        allowNull: false,
        defaultValue:'1'
    }
});

const UserCategoriesMap = sequelize.define("user_categories_maps", {
    category_id: {
        type: DataTypes.INTEGER,
        references:{
            model:'categories',
            key:'id'
        }
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    }
});

const UserCase = sequelize.define("user_cases", {
    
    title: {
        type: DataTypes.STRING
    },

    details: {
        type: DataTypes.TEXT
    },

    additional_title: {
        type: DataTypes.STRING
    },

    additional_details: {
        type: DataTypes.TEXT
    },

    bid_duration: {
        type: DataTypes.STRING
    },

    bid_duration_date: {
        type: DataTypes.STRING
    },

    bid_duration_date_time: {
        type: DataTypes.DATE
    },

    amount_required: {
        type: DataTypes.INTEGER
    },

    much_possible_money: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    mc_agreement_doc: {
        type: DataTypes.STRING
    },

    mc_agreement_signature: {
        type: DataTypes.STRING
    },

    agreement_date: {
        type: DataTypes.DATE
    },

    mc_plaintiff_agreement_doc: {
        type: DataTypes.STRING
    },

    range: {
        type: DataTypes.TEXT
    },

    lawyer_location: {
        type: DataTypes.TEXT
    },

    experience: {
        type: DataTypes.TEXT
    },

    case_poster_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    category_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'categories',
            key: 'id'
        }
    },

    case_status: {
        type: DataTypes.ENUM({
            values:['waiting','accept','withdraw','decline','completed']
        }),
        defaultValue: 'waiting'
    },

    published: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    publish_date: {
        type: DataTypes.DATE,
        allowNull: true
    },

    active: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '1'
    },

    financing_type: {
        type: DataTypes.STRING
    },
    
    reg_month: {
        type: DataTypes.INTEGER
    },

    bid_period_close: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    bid_period_close_12_hours: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    bid_period_close_24_hours: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    bid_period_close_48_hours: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '0'
    },


});

const CaseDocument = sequelize.define('case_documents',{
    
    comments: {
        type: DataTypes.TEXT
    },

    document_link: {
        type: DataTypes.TEXT
    },

    document_type: {
        type: DataTypes.STRING
    },

    document_name: {
        type: DataTypes.STRING,
        allowNull:true
    },
    
    document_size: {
        type: DataTypes.STRING,
        allowNull:true
    },

    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'user_cases',
            key: 'id'
        },
        allowNull: false
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        },
        allowNull: true
    },


    lawyer_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        },
        allowNull: true
    },

    document_category_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'document_categories',
            key: 'id'
        },
        allowNull: false
    }

});

const CaseFaq = sequelize.define('case_faqs',{

    question: {
        type: DataTypes.TEXT,
    },

    answer: {
        type: DataTypes.TEXT,
    },

    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model:'user_cases',
            key:'id'
        }
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model:'users',
            key:'id'
        }
    }

});

const CaseNDA = sequelize.define('case_ndas',{
    
    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'user_cases',
            key: 'id'
        }
    },

    plaintiff_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    nda_content_path: {
        type: DataTypes.STRING
    },

    nda_signature_path: {
        type: DataTypes.STRING
    },

    signature_date: {
        type: DataTypes.STRING
    }

});

const ProfileCaseCreationTime = sequelize.define('profile_case_creation_times',{
    
    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    from_time: {
        type: DataTypes.DATE
    },

    to_time: {
        type: DataTypes.DATE
    }

});

const CaseFavourite = sequelize.define('case_favourites',{
    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'user_cases',
            key: 'id'
        },
        allowNull: false
    },

    plaintiff_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        },
        allowNull: false
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        },
        allowNull: false
    }
});

const CompoundType = sequelize.define('compound_types',{
    compound_type: {
        type: DataTypes.ENUM({
            values:['Quarterly','Monthly','Half Yearly','Yearly'],
            defaultValue: 'Monthly'
        })
    }
});

const CaseLitigationFirmBid = sequelize.define('case_litigation_firm_bids',{

    message: {
        type: DataTypes.TEXT
    },

    interest_rate: {
        type: DataTypes.INTEGER
    },
    
    amount_required: {
        type: DataTypes.INTEGER
    },

    fund_amount: {
        type: DataTypes.INTEGER
    },

    compound_type: {
        type: DataTypes.INTEGER,
        references: {
            model: 'compound_types',
            key: 'id'
        }
    },

    category_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'categories',
            key: 'id'
        }
    },

    purchase_price_cap: {
        type: DataTypes.INTEGER
    },

    minimum_repayment: {
        type: DataTypes.INTEGER
    },

    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'user_cases',
            key: 'id'
        },
        allowNull: false
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        },
        allowNull: false
    },

    plaintiff_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        },
        allowNull: false
    },

    status: {
        type: DataTypes.ENUM({
            values:['out-standing','waiting','accept','withdraw','decline','completed']
        }),
        defaultValue: 'out-standing'
    },

    plaintiff_signature: {
        type: DataTypes.STRING,
        allowNull: true
    },

    plaintiff_signature_date: {
        type: DataTypes.DATEONLY
    },

    litigation_firm_signature: {
        type: DataTypes.STRING,
        allowNull: true
    },

    litigation_firm_signature_date: {
        type: DataTypes.DATEONLY
    },

    pl_lf_agreement_doc: {
        type: DataTypes.STRING,
        allowNull: true
    },

    financing_type: {
        type: DataTypes.ENUM({
            values:['New','Sell a Claim']
        }),
        defaultValue: 'New',
        allowNull: false
    },

    active: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '1'
    },

    reg_month: {
        type: DataTypes.INTEGER
    },

    // bid_period_close: {
    //     type: DataTypes.ENUM({
    //         values: ['0', '1']
    //       }),
    //       allowNull: false,
    //       defaultValue: '0'
    // },
    
});

const TimeBtwAuctionAgreement = sequelize.define('time_btw_auction_agreements',{
    
    from_time: {
        type: DataTypes.DATE
    },

    to_time: {
        type: DataTypes.DATE
    },

    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model:'user_cases',
            key: 'id'
        },

        allowNull: false
    },

    plaintiff_id: {
        type: DataTypes.INTEGER,
        references: {
            model:'users',
            key: 'id'
        },

        allowNull: true
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model:'users',
            key: 'id'
        },

        allowNull: false
    }

});

const CaseActivity = sequelize.define('case_activities',{
    activity_date: {
        type: DataTypes.DATEONLY,
    },

    event_title: {
        type: DataTypes.STRING,
        allowNull: true
    },

    event_date: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    event_time: {
        type: DataTypes.TIME,
        allowNull: true
    },

    activity_details: {
        type: DataTypes.TEXT
    },

    activity_response: {
        type: DataTypes.TEXT
    },

    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'user_cases',
            key: 'id'
        }
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    lawyer_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        },
        allowNull:true
    },

    activity_type: {
        type: DataTypes.STRING,
        allowNull: true
    }
});

const Chat = sequelize.define('chats',{
    message: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    media_file : {
        type: DataTypes.STRING,
        allowNull: true
    },

    file_name: {
        type:DataTypes.STRING,
        allowNull: true
    },

    mime_type: {
        type:DataTypes.STRING,
        allowNull: true
    },

    file_size: {
        type:DataTypes.STRING,
        allowNull: true
    },

    sender_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    receiver_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    sender_status: {
        type: DataTypes.ENUM({
            values: ['0', '1']
        }),
        allowNull: false,
        defaultValue: '0'
    },

    receiver_status: {
        type: DataTypes.ENUM({
            values: ['0', '1']
        }),
        allowNull: false,
        defaultValue: '0'
    }
});

const ChatUser = sequelize.define('chat_users',{
    sender_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    receiver_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    last_message: {
        type: DataTypes.TEXT
    },
    
    last_media_file : {
        type: DataTypes.STRING,
        allowNull: true
    },

    last_mime_type: {
        type:DataTypes.STRING,
        allowNull: true
    },

    last_file_size: {
        type:DataTypes.STRING,
        allowNull: true
    },

    // current_user: {
    //     type: DataTypes.INTEGER,
    //     references: {
    //         model: 'users',
    //         key: 'id'
    //     }
    // },

    // receiver_user: {
    //     type: DataTypes.INTEGER,
    //     references: {
    //         model: 'users',
    //         key: 'id'
    //     }
    // }
});


// const ChatUser2 = sequelize.define('chat_users2',{
    
//     receiver_id: {
//         type: DataTypes.INTEGER,
//         references: {
//             model: 'users',
//             key: 'id'
//         }
//     },

//     sender_id: {
//         type: DataTypes.INTEGER,
//         references: {
//             model: 'users',
//             key: 'id'
//         }
//     },
// });


const ChatPermission = sequelize.define('chat_permissions',{

    sender_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    receiver_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    permission: {
        type: DataTypes.ENUM({
            values: ['0', '1']
          }),
          allowNull: false,
          defaultValue: '0'
    }
});

const Notification = sequelize.define('notifications',{
    
    notifiable_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    data: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    type: {
        type: DataTypes.STRING,
        allowNull: false
    },

    status: {
        type: DataTypes.ENUM({
            values:['0','1']
        }),
        defaultValue: '0'
    }
    
});

// const NotificationSetting = sequelize.define('notification_settings',{
    
//     notifiable_id: {
//         type: DataTypes.INTEGER,
//         references: {
//             model: 'users',
//             key: 'id'
//         }
//     },

//     lawyer_bid_notification: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     bid_rescindment_by_lawyer: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     chat_notifications: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     new_question_alerts: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     litigation_finance_firm_bid: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     bid_withdrawal_by_finance_firm: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     case_status_update: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     end_of_lawyer_bid_period: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     end_of_finance_firm_bid_period: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     contract_signing_notification: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     },

//     case_removal_by_marketcase: {
//         type: DataTypes.ENUM({
//             values: ['0','1']
//           }),
//           allowNull: false,
//           defaultValue: '0'
//     }

// });

const NotificationSetting = sequelize.define('notification_settings',{
    
    notifiable_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    receive_bid_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    receive_bid_decline_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    receive_bid_withdrawal_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    end_of_litigation_firm_bid_period: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    receive_chat_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    case_status_update: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    contract_signing_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    case_removal_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    receive_new_case_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    receive_plaintiff_other_bid_accept: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    receive_plaintiff_bid_accept: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    receive_case_decline_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    receive_case_withdrawal_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    end_of_case_period_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    new_question_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    new_question_bid_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    new_question_favorite_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    case_activity_event_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    case_activity_status_update_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    new_document_notification: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    bid_window_closure: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    },

    periodic_bid_window_closed: {
        type: DataTypes.ENUM({
            values: ['0','1']
          }),
          allowNull: false,
          defaultValue: '0'
    }

});

const Payment = sequelize.define('payments',{
    
    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'user_cases',
            key: 'id'
        },
        allowNull: false
    },

    user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    charge_date: {
        type: DataTypes.DATE
    },

    amount: {
        type: DataTypes.STRING
    },

    card_holder_name:{
        type: DataTypes.STRING
    },

    country:{
        type: DataTypes.STRING
    },

    state_id:{
        type: DataTypes.INTEGER,
        references: {
            model: 'states',
            key: 'id'
        }
    },

    zip_code:{
        type: DataTypes.STRING
    },

    txn_id:{
        type: DataTypes.STRING
    }

});

const FeeStructure = sequelize.define('fee_structure',{
    
    lf_fee_amount: {
        type: DataTypes.INTEGER
    },

    lawyer_fee_amount: {
        type: DataTypes.INTEGER
    }

});

const DailyActiveUser = sequelize.define('daily_active_users',{
    
    logged_in_user_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    reg_day: {
        type: DataTypes.INTEGER
    }
});

const LawyerAssignedCase = sequelize.define('lawyer_assigned_cases',{
    
    lawyer_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    plaintiff_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'users',
            key: 'id'
        }
    },

    case_id: {
        type: DataTypes.INTEGER,
        references: {
            model: 'user_cases',
            key: 'id'
        }
    }
});

// Relations

Users.hasOne(UserProfileDetail,{
    foreignKey:'user_id'
});

Users.hasMany(UserCase,{
    foreignKey:'case_poster_id'
});

Users.hasMany(LawyerBarRegistration,{
    foreignKey: 'user_id'
});

// Plaintiff details with Case
UserCase.belongsTo(Users,{
    foreignKey:'case_poster_id'
});

UserCase.hasMany(CaseDocument,{
    foreignKey:'case_id'
});

UserCase.hasMany(CaseLitigationFirmBid,{
    foreignKey:'case_id',
});

UserCase.hasMany(CaseFavourite,{
    foreignKey:'case_id',
});

UserCase.hasMany(CaseActivity,{
    foreignKey:'case_id'
});

UserCase.hasMany(CaseFaq,{
    foreignKey: 'case_id'
});

// UserCase.belongsTo(UserProfileDetail,{
//     foreignKey: 'case_poster_id',
// });

UserCase.hasOne(UserProfileDetail,{
    foreignKey: 'user_id',
    sourceKey: 'case_poster_id'
});

LawyerAssignedCase.hasOne(UserProfileDetail,{
    foreignKey: 'user_id',
    sourceKey: 'lawyer_id'
});

LawyerAssignedCase.hasMany(UserCase,{
    foreignKey: 'id',
    sourceKey: 'case_id'
});

CaseLitigationFirmBid.belongsTo(UserCase, {
    foreignKey:'case_id',
    sourceKey: 'id'
});

// These below 2 relations has been used in LF and Plaintiffs Case Listings
CaseLitigationFirmBid.hasMany(Users, {
    foreignKey:'id',
    sourceKey: 'plaintiff_id'
});

// CaseLitigationFirmBid.hasMany(UserProfileDetail, {
//     foreignKey:'id',
//     sourceKey: 'plaintiff_id'
// });

CaseLitigationFirmBid.hasMany(UserProfileDetail, {
    foreignKey:'user_id',
    sourceKey: 'plaintiff_id'
});

CaseLitigationFirmBid.belongsTo(UserProfileDetail, {
    foreignKey:'user_id',
    sourceKey: 'user_id'
});

CaseLitigationFirmBid.hasMany(CaseDocument, {
    foreignKey: 'case_id',
    sourceKey: 'case_id'
});

CaseLitigationFirmBid.hasMany(CompoundType, {
    foreignKey: 'id'
});

// CaseLitigationFirmBid.belongsToMany(Users,{
//     foreignKey: 'id',
//     sourceKey: 'user_id'
// });

CaseLitigationFirmBid.hasMany(CaseActivity, {
    foreignKey: 'case_id',
    sourceKey: 'case_id'
});

CaseFavourite.belongsTo(UserCase,{
    foreignKey: 'case_id',
});

CaseFavourite.belongsTo(Users,{
    foreignKey: 'plaintiff_id',
});

CaseFavourite.hasOne(UserProfileDetail,{
    foreignKey: 'user_id',
    sourceKey: 'plaintiff_id'
});

CaseFavourite.hasMany(CaseDocument,{
    foreignKey: 'case_id',
    sourceKey: 'case_id'
});

ChatUser.belongsTo(Users, {
    foreignKey: 'sender_id'
});

ChatUser.belongsTo(UserProfileDetail, {
    foreignKey: 'sender_id', // this key has been changed from receiver_id to sender_id for listChatUser API in chatController
    targetKey: 'user_id'
});

Chat.belongsTo(Users, {
    foreignKey: 'receiver_id'
});

ChatUser.hasMany(Chat, {
    foreignKey: 'sender_id',
    sourceKey: 'sender_id'
});

// This is being used in Case activity Module
CaseActivity.belongsTo(UserCase,{
    foreignKey:'case_id'
});

CaseActivity.hasMany(Users,{
    foreignKey:'id',
    sourceKey:'user_id'
});

CaseActivity.hasMany(UserProfileDetail,{
    foreignKey:'id',
    // sourceKey:'user_id' // Plaintriff id
    sourceKey:'lawyer_id'
});

Payment.hasOne(State,{
    foreignKey: 'id',
    sourceKey:'state_id'
});

Payment.hasOne(Users,{
    foreignKey: 'id',
    sourceKey:'user_id'
});

Payment.hasOne(UserCase,{
    foreignKey: 'id',
    sourceKey:'case_id'
});

export default {sequelize, Contact, Subscribe, HelpAndSupport, GeneralFaqsCategory, GeneralFaq, State, Category, ForgotPassword, UserCategoriesMap, Users, UserProfileDetail, LawyerBarRegistration, UserCase, CaseDocument, CaseFaq, CaseNDA, ProfileCaseCreationTime, CaseFavourite, DocumentCategory, CompoundType, CaseLitigationFirmBid, TimeBtwAuctionAgreement, CaseActivity, Chat, ChatUser, ChatPermission, Notification, Payment, FeeStructure, NotificationSetting, DailyActiveUser, LawyerAssignedCase};
