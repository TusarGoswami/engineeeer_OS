import { OAuthService } from './oauth.service.js';
import { getRefreshCookieOptions } from './auth.controller.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

export class OAuthController {
  static async google(req, res, next) {
    try {
      const { code, redirectUri } = req.body;
      const context = {
        userAgent: req.headers['user-agent'] || '',
        ipAddress: req.ip || '',
      };

      const result = await OAuthService.exchangeGoogleCode(code, redirectUri, context);

      res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions(req));

      res.status(200).json({
        success: true,
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async github(req, res, next) {
    try {
      const { code, redirectUri } = req.body;
      const context = {
        userAgent: req.headers['user-agent'] || '',
        ipAddress: req.ip || '',
      };

      const result = await OAuthService.exchangeGitHubCode(code, redirectUri, context);

      res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions(req));

      res.status(200).json({
        success: true,
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default OAuthController;
