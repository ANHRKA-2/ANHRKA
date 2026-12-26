ANHRKA WEBSITE — SETUP GUIDE
============================

FILES
-----
index.html             Public customer storefront
publisher.html         Publisher sign-in and product manager
styles.css             Black-and-gold styling and responsive layout
firebase-config.js     Connected to the ANHRKA-1 Firebase web app
js/storefront.js       Reads public products from Firestore
js/publisher.js        Publisher login and product management
firestore.rules        Public product reading; publisher-only editing

IMPORTANT
---------
- The approved publisher email in this project is:
  meerrazasoomro170@gmail.com
- No password is saved in these files. Sign in with the password you set in
  Firebase Authentication. Keep that password private.
- Firebase Storage uploads are intentionally not used in this version.
  To show a product photo, paste a direct HTTPS image URL in the publisher
  form. Product details are stored in Firestore.
- The Firebase web config is client-side app configuration, not an admin
  password or service-account key. Database security is controlled by the
  Firestore Rules.

PUBLISH TO GITHUB PAGES
-----------------------
1. Extract this ZIP.
2. Upload all files and the "js" folder to the root of your GitHub repository.
   Keep the folder structure exactly as shown.
3. In GitHub, open repository Settings > Pages.
4. Under Build and deployment, choose "Deploy from a branch".
5. Select your main branch and "/ (root)", then Save.
6. Your public site will load at the GitHub Pages URL.
7. Publisher page URL is the same base URL followed by:
   /publisher.html

FIREBASE CHECKLIST
------------------
1. Firebase project: ANHRKA-1
2. Firestore Database must already exist.
3. Authentication > Sign-in method > Email/Password must be enabled.
4. Authentication > Users must contain the publisher account:
   meerrazasoomro170@gmail.com
5. Firestore Database > Rules should contain the rules in firestore.rules.
   Publish those rules if the Firebase console does not already show the same
   rules as Published.
6. Authentication > Settings > Authorized domains:
   add your GitHub Pages host, such as YOUR-USERNAME.github.io
   (host only; do not include https:// or a page path).

HOW TO USE THE PUBLISHER PAGE
-----------------------------
1. Open /publisher.html on your GitHub Pages site.
2. Sign in with the approved email and its Firebase Authentication password.
3. Add product name, category, price and optional description.
4. For a product image, paste a direct HTTPS image link.
5. Choose whether it should be featured and visible in the store.
6. Press "Publish product".
7. Use Edit or Delete beside any product to manage it.

SECURITY NOTES
--------------
- The publisher page URL is not secret. Anyone can open the sign-in screen,
  but only the approved Firebase account can modify products.
- Never put an account password, private service-account JSON, or other
  secret credential in HTML, JavaScript, GitHub, or chat.
- Do not set Firestore to Test mode. Use the supplied publisher-only rules.
- The supplied rules allow anyone to read the products collection and allow
  only the approved signed-in email to create, update or delete products.
  Other Firestore documents are blocked.
- This project does not use Firebase Storage. Firestore and Authentication
  usage remains subject to Firebase's plan limits and quotas.
