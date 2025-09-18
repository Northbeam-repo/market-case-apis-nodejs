// import sequelizePkg from 'sequelize';
// const { DataTypes } = sequelizePkg;
// import sequelize from '../config.js';

// const UserProfileDetail = sequelize.define('user_profile_details',{
//     first_name: {
//         type: DataTypes.STRING
//     },
    
//     middle_name: {
//         type: DataTypes.STRING
//     },
    
//     last_name: {
//         type: DataTypes.STRING
//     },

//     about: {
//         type: DataTypes.STRING
//     },

//     dob: {
//         type: DataTypes.DATEONLY
//     },

//     gender: {
//         type: DataTypes.ENUM({
//               values: ['m', 'f','o','na']
//             })
//         },
        
//     ethnicity: {
//         type: DataTypes.STRING
//     },

//     marital_status: {
//         type: DataTypes.STRING
//     },
    
//     profile_image: {
//         type: DataTypes.STRING
//     },
    
//     firm_name: {
//         type: DataTypes.STRING
//     },
    
//     firm_address: {
//         type: DataTypes.STRING
//     },
    
//     bar_addmitance_date: {
//         type: DataTypes.DATEONLY
//     },

//     bar_certificate: {
//         type: DataTypes.STRING
//     },

//     url: {
//         type: DataTypes.STRING
//     },
    
//     street: {
//         type: DataTypes.STRING
//     },

//     house: {
//         type: DataTypes.STRING
//     },

//     city: {
//         type: DataTypes.STRING
//     },

//     state: {
//         type: DataTypes.STRING
//     },

//     zip_code: {
//         type: DataTypes.INTEGER
//     },

//     country_region: {
//         type: DataTypes.STRING
//     },
    
//     id_type: {
//         type: DataTypes.STRING
//     },

//     id_front: {
//         type: DataTypes.STRING
//     },

//     id_back: {
//         type: DataTypes.STRING
//     },

//     phone_number: {
//         type: DataTypes.STRING
//     },

//     occupation: {
//         type: DataTypes.STRING
//     },

//     employer: {
//         type: DataTypes.STRING
//     },
    
//     state_id: {
//         type: DataTypes.INTEGER
//     },

//     user_id: {
//         type: DataTypes.INTEGER,
//         references: {
//             model: 'users',
//             key: 'id'
//         }
//     }

//  });

// //  import Users from './Users.js';
// //  UserProfileDetail.belongsTo(Users,{
// //    foreignKey:'user_id'
// //  });

// export default UserProfileDetail;
