import * as authService from "../services/auth.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json(new ApiResponse(201, result, "Account registered successfully"));
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.body);
    res.status(200).json(new ApiResponse(200, result, "Login successful"));
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res) {
  res.status(200).json(new ApiResponse(200, null, "Logged out successfully"));
}

export async function forgotPassword(req, res, next) {
  try {
    const result = await authService.sendPasswordReset(req.body.email);
    res.status(200).json(new ApiResponse(200, result, "Password reset email processed"));
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  res.status(200).json(new ApiResponse(200, req.user, "Profile fetched"));
}

export async function updateMe(req, res, next) {
  try {
    const updated = await authService.updateUserProfile(req.user.id, req.body);
    res.status(200).json(new ApiResponse(200, updated, "Profile updated"));
  } catch (err) {
    next(err);
  }
}

export async function enableProvider(req, res, next) {
  try {
    const updated = await authService.activateProviderRole(req.user.id, req.user.roles);
    res.status(200).json(new ApiResponse(200, updated, "Charger Provider role activated"));
  } catch (err) {
    next(err);
  }
}