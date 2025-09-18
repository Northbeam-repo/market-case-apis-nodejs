import db from "../models/config.js";

const Category = db.Category;
const DocumentCategory = db.DocumentCategory;
export default {

    addCategory: async (req,res) => {

        try {
            let errors = {};
            if(req.body.name.length <= 0){
                Object.assign(errors,{'name':['category name is required']});
                res.status(422).json({'message':'error occurred','errors':errors});
                return;
            }

            const category_add_result = await Category.create({
                name:req.body.name
            });

            if(!category_add_result.dataValues){
                Object.assign(errors,{'db_error':['category could not be added']});
                res.status(422).json({'message':'error occurred','errors':errors});
                return;
            }
    
            res.status(201).json({'success':'true','message':'category added'});
            return;
            
        } catch (error) {
            let exception_error = error.message;
            res.status(422).json({'message':'validation error',exception_error:[error.errors]});
            return;
        }
    },

    viewCategories: async (req,res) => {
        try {
            const category_view_result = await Category.findAll({});

            if(!category_view_result.length > 0){
                res.status(201).json({'success':'true','message':'no category added yet'});
                return;
            }

            res.status(200).json({'success':'true','data':category_view_result});
            return;
            
        } catch (error) {
            res.status(422).json({'success':'false','message':error.errors[0].message});
            return;
        }
    },

    listDocumentCategories: async (req,res) => {

        await DocumentCategory.findAll().then((response)=>{
            res.status(200).json({'success':'true','data':response});
        }).catch((error)=>{
            res.status({'success':'false','message':'error occurred','errors':error});
        });
    }
}