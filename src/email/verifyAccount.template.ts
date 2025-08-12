export const verifyAccountTemplate = (code: number) => {
  return `<!DOCTYPE html>
    <html>
      <head>
        <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/font-awesome/4.7.0/css/font-awesome.min.css">
        <style type="text/css">
          body{background-color: #888BDF;margin: 0px;}
        </style>
      </head>
      <body style="margin:0px;">
        <table border="0" width="50%" style="margin:auto;padding:30px;background-color: #fff; border-radius:10px">
          <tr>
            <td>
              <table border="0" width="100%">
                <tr>
                  <td>
                    <h1>
                      <img width="100px" src="https://res.cloudinary.com/ddajommsw/image/upload/v1670702280/Group_35052_icaysu.png">
                    </h1>
                  </td>
                </tr>
                <td>
                  <p style="text-align: right;"><a href="http://localhost:4200/" target="_blank" style="text-decoration: none;">اذهب إلى الموقع</a></p>
                </td>
              </table>
            </td>
          </tr>
          <tr>
            <td>
              <table border="0" cellpadding="0" cellspacing="0" style="text-align:center;width:100%;background-color: #fff;">
                <tr>
                  <td>
                    <h1 style="padding-top:25px; color:#1e1e2d; font-weight:500">تأكيد الحساب</h1>
                    <p style="padding:0 100px;">
                      لتأكيد حسابك، يرجى استخدام الرمز التالي:
                    </p>
                    <div style="width:200px;padding:15px 0;background:#f6f6f6;margin:0 auto;">
                      <div style="font-size:24px;padding:5px 0; color:#1e1e2d;">${code}</div>
                    </div>
                    <p style="padding-top:25px;">شكراً لك على التسجيل في موقعنا</p>
                    <p style="padding-bottom:30px;">مع تحياتنا،<br>فريق الدعم</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td>
              <table border="0" width="100%" style="border-radius: 5px;text-align: center;">
                <tr>
                  <td>
                    <div style="margin-top: 20px;">
                      <span style="font-size:12px; font-weight:400;color:#999">هذه رسالة آلية، يرجى عدم الرد عليها</span>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>`;
};