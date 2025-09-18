import { Op } from "sequelize";
import validator from "validator";
import db from "../models/config.js";
const UserProfileDetail = db.UserProfileDetail;

export default {
    updateProfileStep1Meter: async (req) => {
        let profile_percentageous = 30;
        const {gender,ethnicity,marital_status,phone_number,occupation,employer,user_id} = req.body;
        profile_percentageous = (!validator.isEmpty(gender)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(ethnicity)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(marital_status)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(phone_number)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(occupation)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(employer)) ? profile_percentageous+=5 : profile_percentageous;
        console.log(profile_percentageous);

        const result = await UserProfileDetail.update({
            profile_completion_percentage:profile_percentageous
        },{
            where:{
                user_id:user_id
            }
        });
    },

    updateProfileStep2Meter: async (req) => {
        const {street,house,city,state_ids,language_ids,zip_code,country_region,user_id} = req.body;
        
        const result1 = await UserProfileDetail.findOne({
            where:{
                user_id:user_id
            }
        });

        let profile_percentageous = result1.profile_completion_percentage;
        console.log(profile_percentageous);

        profile_percentageous = (!validator.isEmpty(street)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(house)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(city)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(zip_code)) ? profile_percentageous+=5 : profile_percentageous;
        profile_percentageous = (!validator.isEmpty(country_region)) ? profile_percentageous+=5 : profile_percentageous;

        console.log(profile_percentageous);

        let result = await UserProfileDetail.update({
            profile_completion_percentage:profile_percentageous
        },{
            where:{
                user_id:user_id
            }
        });
    },

    // // Functions for Model Profile Meter
    // calculatePersonalInformation: async (req,res) => {
    //     let personal_information_percentageous = 30;
        
    //     let personal_information_result = await UserProfileDetail.findOne({
    //         where:{id:req.body.user_id}
    //     });
    //     console.log(result1.dataValues);

    //     personal_information_percentageous = (personal_information_result.dataValues.gender != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
    //     personal_information_percentageous = (personal_information_result.dataValues.ethnicity != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
    //     personal_information_percentageous = (personal_information_result.dataValues.marital_status != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
    //     personal_information_percentageous = (personal_information_result.dataValues.profile_image != null) ? personal_information_percentageous+=20 : personal_information_percentageous;
    //     personal_information_percentageous = (personal_information_result.dataValues.occupation != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
    //     personal_information_percentageous = (personal_information_result.dataValues.employer != null) ? personal_information_percentageous+=10 : personal_information_percentageous;
    //     // res.status(200).json({'success':'true','personal_information_percentageous':personal_information_percentageous});
    // // },

    // // // Functions for Model Profile Meter
    // // calculateAddressInformation: async (req,res) => {
    //     let address_information_percentageous = 0;
        
    //     let address_information_result = await UserProfileDetail.findOne({
    //         where:{id:2}
    //     });

    //     address_information_percentageous = (address_information_result.dataValues.street != null) ? address_information_percentageous+=20 : address_information_percentageous;
    //     address_information_percentageous = (address_information_result.dataValues.house != null) ? address_information_percentageous+=20 : address_information_percentageous;
    //     address_information_percentageous = (address_information_result.dataValues.city != null) ? address_information_percentageous+=20 : address_information_percentageous;
    //     address_information_percentageous = (address_information_result.dataValues.state != null) ? address_information_percentageous+=10 : address_information_percentageous;
    //     address_information_percentageous = (address_information_result.dataValues.zip_code != null) ? address_information_percentageous+=20 : address_information_percentageous;
    //     address_information_percentageous = (address_information_result.dataValues.country_region != null) ? address_information_percentageous+=10 : address_information_percentageous;
    //     // res.status(200).json({'success':'true','address_information_percentageous':address_information_percentageous});
    // // },

    // // // Functions for Model Profile Meter
    // // calculateIdVerificationInformation: async (req,res) => {
    //     let id_verification_information_percentageous = 0;
        
    //     let id_verification_result = await UserProfileDetail.findOne({
    //         where:{id:2}
    //     });

    //     id_verification_information_percentageous = (id_verification_result.dataValues.id_type != null) ? id_verification_information_percentageous+=100 : id_verification_information_percentageous;
    //     // res.status(200).json({'success':'true','id_verification_percentageous':id_verification_information_percentageous});
    // },
}