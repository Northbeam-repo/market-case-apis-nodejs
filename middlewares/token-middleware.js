import Jwt, { decode } from 'jsonwebtoken'
import express from 'express'
const app = express()

export default app.use((req, res, next) => {
    let token_errors = {};
    try {
        
        const front_headers = req.headers;
        
        if(!front_headers.authorization){
            token_errors.token_unavailable = [`no authorization token is available`]
            res.status(422).json({'status':'false','message':'error occurred','errors':token_errors});
            return;
        }

        const token_arr = front_headers.authorization.split(' ');

        Jwt.verify(token_arr[1],process.env.SECRET, (err,decoded) => {
            if(!decoded){
                token_errors.token_unavailable = [`token could not authenticate`]
                res.status(422).json({'status':'false','message':'error occurred','errors':token_errors});
                return;
            }
            // console.log(`User Id: ${decoded.userId}`);
            return true;
        });
        
        next();

    } catch (error) {
        res.status(422).json(error.message);
        return;
    }
});