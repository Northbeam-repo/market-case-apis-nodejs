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
}