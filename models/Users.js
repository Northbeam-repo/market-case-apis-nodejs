// import sequelizePkg from 'sequelize';
// const {Sequelize, DataTypes} = sequelizePkg;
// import sequelize from '../config.js';

// import UserProfileDetail from './UserProfileDetail.js';
// import Roles from './Roles.js';

// const Users = sequelize.define("users", {
//     name: {
//       type: DataTypes.STRING,
//       allowNull: false
//     },
    
//     email: {
//       type: DataTypes.STRING,
//       allowNull: false,
//       unique: true
//     },

//     password: {
//         type: DataTypes.STRING,
//         allowNull: false,
//     },

//     email_verified_at: {
//       type: DataTypes.DATE,
//     },

//     role_id: {
//         type: DataTypes.INTEGER,
//         allowNull: false,
//         references: {
//             model: 'roles',
//             key: 'id'
//         }
//     },

//     status: {
//       type: DataTypes.ENUM({
//         values: ['approved','pending','blocked']
//       }),
//       allowNull: false,
//       defaultValue: 'pending'
//     },

//     verification_code: {
//         type: DataTypes.INTEGER,
//         allowNull: false
//     }
//  });

// //  Users.associate = function (models) { 
//     Users.hasOne(UserProfileDetail,{
//       foreignKey:'user_id'
//     });
// //  }

// //  Users.associate = function (models) {
//     Users.belongsTo(Roles,{
//       foreignKey:'role_id'
//     });
// //  }

// export default Users;