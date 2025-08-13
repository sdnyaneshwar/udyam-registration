import React, { useState } from 'react'
import AadhaarVerificationCard from '../components/AdharVerificationCard'
import PANVerificationCard from '../components/PANVerificationCard'

const Home = () => {
  const [isOtpVerified, setIsOtpVerified] = useState(false)

  return (
    <div>
      <AadhaarVerificationCard onOtpVerified={() => setIsOtpVerified(true)} />
      {isOtpVerified && <PANVerificationCard />}
    </div>
  )
}

export default Home
