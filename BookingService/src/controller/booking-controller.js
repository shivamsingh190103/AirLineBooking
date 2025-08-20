const {StatusCodes}=require('http-status-codes')

const {BookingService }=require('../services/index')

const bookingService =new BookingService()

const create =async (req,res)=>{
    try{

        

        // Ensure userId from gateway is included
        const payload = { ...req.body }
        if (!payload.userId && req.headers['x-user-id']) {
            payload.userId = Number(req.headers['x-user-id'])
        }
        const response = await bookingService.createBooking(payload)
        console.log("From Booking Controller",response)
        return res.status(StatusCodes.OK).json({
            message:'successfully created booking',
            success:true,
            data:response,
            err:{}
        })
    }catch(error){
        console.log("From BookingController ",error)
        return res.status(error.statusCodes).json({
            message:error.message,
            success:false,
            data:{},
            err:error.explanation
        })
    }
}



module.exports={
    create
}