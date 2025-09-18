// import sequelizePkg from 'sequelize';
// const { DataTypes } = sequelizePkg;
// import sequelize from './config.js';

// const ForgotPassword = sequelize.define("forgot_password", {
//     user_id: {
//         type: DataTypes.INTEGER,
//         references: {
//             model:'users',
//             key:'id'
//         }
//     },

//     otp: {
//         type: DataTypes.STRING,
//         allowNull: false
//     },

//     active: {
//         type: DataTypes.ENUM({
//             values:['0','1']
//         }),
//         allowNull: false,
//         defaultValue:'1'
//     }
// });

// export default ForgotPassword;