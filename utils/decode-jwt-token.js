import Jwt, { decode } from 'jsonwebtoken'

const decodeJwtToken = (req,res) => {
    let token_errors = {};
    try {
        
        const front_headers = req.headers;
        let data = null;
        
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
            // res.json(decoded.userId)
            // console.log("got result");
            data = decoded;
            // return decoded;

        });
        // return data.userId;
        return data;
        // console.log("not retrun", data)
    } catch (error) {
        res.status(422).json(error.message);
        return;
    }
}

export default decodeJwtToken;