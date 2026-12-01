<?php

namespace App\Http\Requests\Auth;

use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        return [
            'login' => ['nullable', 'string'],
            'phone_number' => ['nullable', 'string'],
            'email' => ['nullable', 'string'],
            'password' => ['required', 'string'],
        ];
    }

    /**
     * Attempt to authenticate the request's credentials.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $loginInput = trim($this->input('phone_number') ?? $this->input('login') ?? $this->input('email') ?? '');

        if ($loginInput === '') {
            throw ValidationException::withMessages([
                'phone_number' => 'Nomor HP atau Email wajib diisi.',
                'email' => 'Nomor HP atau Email wajib diisi.',
            ]);
        }

        $isEmail = filter_var($loginInput, FILTER_VALIDATE_EMAIL);
        $user = null;

        if ($isEmail) {
            $user = \App\Models\User::where('email', $loginInput)->first();
        } else {
            $cleanPhone = preg_replace('/[^0-9]/', '', $loginInput);
            $variants = array_filter(array_unique([
                $loginInput,
                $cleanPhone,
                str_starts_with($cleanPhone, '62') ? '0' . substr($cleanPhone, 2) : '',
                str_starts_with($cleanPhone, '0') ? '62' . substr($cleanPhone, 1) : '',
                str_starts_with($cleanPhone, '0') ? '+62' . substr($cleanPhone, 1) : '',
            ]));

            $user = \App\Models\User::where(function ($q) use ($variants, $loginInput) {
                if (!empty($variants)) {
                    $q->whereIn('phone_number', $variants);
                }
                $q->orWhere('email', $loginInput)
                  ->orWhere('name', $loginInput);
            })->first();
        }

        if ($user && \Illuminate\Support\Facades\Hash::check($this->input('password'), $user->password)) {
            Auth::login($user, $this->boolean('remember'));
            RateLimiter::clear($this->throttleKey());
            return;
        }

        if ($isEmail && Auth::attempt(['email' => $loginInput, 'password' => $this->input('password')], $this->boolean('remember'))) {
            RateLimiter::clear($this->throttleKey());
            return;
        }

        RateLimiter::hit($this->throttleKey());

        throw ValidationException::withMessages([
            'phone_number' => 'Nomor HP / Email atau password salah.',
            'email' => 'Nomor HP / Email atau password salah.',
        ]);

        RateLimiter::clear($this->throttleKey());
    }

    /**
     * Ensure the login request is not rate limited.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function ensureIsNotRateLimited(): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), 5)) {
            return;
        }

        event(new Lockout($this));

        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'phone_number' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
            'email' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    /**
     * Get the rate limiting throttle key for the request.
     */
    public function throttleKey(): string
    {
        $loginInput = trim($this->input('phone_number') ?? $this->input('login') ?? $this->input('email') ?? '');
        return Str::transliterate(Str::lower($loginInput).'|'.$this->ip());
    }
}
