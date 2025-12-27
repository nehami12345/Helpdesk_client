import { useState, type FunctionComponent } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { login as loginService } from '../services/authService';
import { useAuth } from "../context/AuthContext";
import ErrorMessage from "./errorMessage";
import LoadingMessage from "./LoadingMessage";
import "../css/login.css";

interface FormData {
  email: string;
  password: string;
}

interface LoginProps { }

const Login: FunctionComponent<LoginProps> = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    shouldFocusError: false,
    mode: 'onSubmit'
  });
  const { dispatch } = useAuth();
  const navigate = useNavigate();

  const [invalidCredentials, setInvalidCredentials] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setInvalidCredentials(false);
    setGeneralError('');

    try {
      const response = await loginService(data.email, data.password);
      dispatch({
        type: 'LOGIN',
        payload: { user: response.user, token: response.token }
      });
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      navigate('/dashboard');
    } catch (error: any) {
      if (error.response?.status === 401) {
        setInvalidCredentials(true);
      } else {
        setGeneralError('Something went wrong');
      }
    }
  };

  return <div className="login-container">
    <form onSubmit={handleSubmit(onSubmit)}>
      <h2>Welcome Back</h2>

      <label htmlFor="email">Email Address</label>
      <input
        id="email"
        type="email"
        placeholder="name@example.com"
        {...register('email', { required: 'Email is required' })}
      />
      {errors.email && <span className="error-msg">{errors.email.message}</span>}

      <label htmlFor="password">Password</label>
      <div className="password-group">
        <input
          id="password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter your password"
          {...register('password', { required: 'Password is required' })}
        />
        <button
          type="button"
          className="toggle-password"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? 'Hide' : 'Show'}
        </button>
      </div>

      {errors.password && <span className="error-msg">{errors.password.message}</span>}

      {invalidCredentials && (
        <ErrorMessage
          message="Invalid email or password. Please check your credentials and try again."
          type="small"
        />
      )}
      {generalError && (
        <ErrorMessage
          message={generalError}
          type="small"
        />
      )}

      <div>
        {isSubmitting && (
          <LoadingMessage
            message="Logging you in..."
            type="small"
          />
        )}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Login Securely'}
        </button>
      </div>

      <p>
        Don't have an account? <Link to="/register">Create Account</Link>
      </p>
    </form>
  </div>
}

export default Login;
