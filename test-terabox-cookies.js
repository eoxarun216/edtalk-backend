require('dotenv').config();

const testTeraBoxCookies = () => {
  console.log('🔄 Testing TeraBox Cookie Configuration...\n');
  
  console.log('📧 Email:', process.env.TERABOX_EMAIL);
  console.log('🔑 Password:', process.env.TERABOX_PASSWORD ? '✅ Set' : '❌ Missing');
  console.log('🍪 Cookies:', process.env.TERABOX_COOKIE ? '✅ Set' : '❌ Missing');
  
  if (process.env.TERABOX_COOKIE) {
    const cookies = process.env.TERABOX_COOKIE.split('; ');
    console.log('\n📋 Cookie Details:');
    cookies.forEach(cookie => {
      const [name, value] = cookie.split('=');
      console.log(`   - ${name}: ${value.substring(0, 20)}...`);
    });
    
    const hasNdus = process.env.TERABOX_COOKIE.includes('ndus_cookie_id');
    const hasCsrf = process.env.TERABOX_COOKIE.includes('csrfToken');
    const hasBrowser = process.env.TERABOX_COOKIE.includes('browserid');
    
    console.log('\n✅ Cookie Validation:');
    console.log(`   - ndus_cookie_id: ${hasNdus ? '✅' : '❌'}`);
    console.log(`   - csrfToken: ${hasCsrf ? '✅' : '❌'}`);
    console.log(`   - browserid: ${hasBrowser ? '✅' : '❌'}`);
    
    if (hasNdus && hasCsrf && hasBrowser) {
      console.log('\n🎉 TeraBox configuration looks good!');
    } else {
      console.log('\n⚠️  Some cookies are missing. Upload may fail.');
    }
  } else {
    console.log('\n❌ TERABOX_COOKIE not set in .env file');
  }
};

testTeraBoxCookies();
