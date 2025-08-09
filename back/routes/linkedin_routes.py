from flask import Blueprint, redirect, request, session, jsonify
import requests
import jwt as pyjwt # PyJWT
import time
from routes.app_config import LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, LINKEDIN_REDIRECT_URI

linkedin_bp = Blueprint("linkedin", __name__, url_prefix="/linkedin")

# Step 1: Redirect user to LinkedIn Login
@linkedin_bp.route("/login")
def linkedin_login():
    scopes = "openid%20profile%20email%20w_member_social"
    auth_url = (
        "https://www.linkedin.com/oauth/v2/authorization"
        f"?response_type=code&client_id={LINKEDIN_CLIENT_ID}"
        f"&redirect_uri={LINKEDIN_REDIRECT_URI}"
        f"&scope={scopes}"
    )
    return redirect(auth_url)

# Step 2: LinkedIn OAuth Callback
@linkedin_bp.route("/callback")
def linkedin_callback():
    code = request.args.get("code")
    error = request.args.get("error")

    if error:
        return f"Error during LinkedIn login: {error}", 400
    
    token_url = "https://www.linkedin.com/oauth/v2/accessToken"
    data = {
        "grant_type": "authorization_code",
        "code": code,
        "redirect_uri": LINKEDIN_REDIRECT_URI,
        "client_id": LINKEDIN_CLIENT_ID,
        "client_secret": LINKEDIN_CLIENT_SECRET,
    }
    headers = {"Content-Type": "application/x-www-form-urlencoded"}
    response = requests.post(token_url, data=data, headers=headers)

    if response.status_code != 200:
        return jsonify({"error": "Failed to get access token", "details": response.json()}), 400
    
    token_data = response.json()
    access_token = token_data.get("access_token")
    id_token = token_data.get("id_token")

    # Decode ID token (no signature verification for dev; verify in prod)
    claims = pyjwt.decode(id_token, options={"verify_signature": False})
    print(claims)
    session["linkedin_token"] = access_token
    session["linkedin_user"] = claims  # contains sub, name, email, etc.

    return redirect("/linkedin/post")

# Step 3: Post to LinkedIn
@linkedin_bp.route("/post", methods=["GET", "POST"])
def post_to_linkedin():
    token = session.get("linkedin_token")
    user_info = session.get("linkedin_user")

    if not token or not user_info:
        return redirect("/linkedin/login")
    
    # The "sub" from ID token is the user's LinkedIn ID
    user_id = user_info.get("sub")
    if not user_id:
        return jsonify({"status": "error", "message": "Missing LinkedIn user ID"}), 400

    headers = {
        "Authorization": f"Bearer {token}",
        "X-Restli-Protocol-Version": "2.0.0",
        "Content-Type": "application/json"
    }

    post_data = {
        "author": f"urn:li:person:{user_id}",
        "lifecycleState": "PUBLISHED",
        "specificContent": {
            "com.linkedin.ugc.ShareContent": {
                "shareCommentary": {"text": f"🚀 AI + LinkedIn = Personal Branding Powerhouse! (Test {time.strftime('%Y-%m-%d %H:%M:%S')})"},
                "shareMediaCategory": "NONE",
            }
        },
        "visibility": {"com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"},
    }

    post_response = requests.post(
        "https://api.linkedin.com/v2/ugcPosts",
        json=post_data,
        headers=headers
    )

    if post_response.status_code == 201:
        return jsonify({"status": "success", "message": "Posted to LinkedIn!"})
    else:
        return jsonify({"status": "error", "message": post_response.json()}), post_response.status_code
