# Email Setup Instructions for IngatTugas

## Current Configuration

The email service is configured to use Resend API. By default, it uses your verified email address: `muhamadandy675@gmail.com`

## Sending Emails to Any Recipient

To send emails to any recipient (not just your own email), you need to verify a domain with Resend.

### Option 1: Verify Your Own Domain (Recommended for Production)

1. **Get a Domain** (if you don't have one):
   - You can get a free domain from services like:
     - Freenom (free domains)
     - Namecheap, GoDaddy, etc. (paid domains)

2. **Verify Domain in Resend**:
   - Go to https://resend.com/domains
   - Click "Add Domain"
   - Follow the DNS verification steps
   - Add the required DNS records to your domain

3. **Update Environment Variables**:
   - Open `backend/.env`
   - Update `FROM_EMAIL` to use your verified domain:
     ```
     FROM_EMAIL=IngatTugas <noreply@yourdomain.com>
     ```
   - Replace `yourdomain.com` with your actual verified domain

4. **Restart Server**:
   ```bash
   npm run dev
   ```

### Option 2: Use Resend's Test Domain (Development Only)

For development/testing, you can use Resend's test domain, but it only works for your verified email:

1. **Update Environment Variables**:
   - Open `backend/.env`
   - Set:
     ```
     FROM_EMAIL=IngatTugas <muhamadandy675@gmail.com>
     ```
   - This will only work for sending to `muhamadandy675@gmail.com`

### Option 3: Use Your Verified Email (Current Setup)

Currently configured to use:
```
FROM_EMAIL=IngatTugas <muhamadandy675@gmail.com>
```

This works for sending to `muhamadandy675@gmail.com` only.

## Environment Variables

Add these to `backend/.env`:

```env
RESEND_API_KEY=re_your_api_key_here
FROM_EMAIL=IngatTugas <muhamadandy675@gmail.com>
FRONTEND_URL=http://localhost:3000
```

## Testing

1. Make sure your `RESEND_API_KEY` is set in `.env`
2. Register a new user
3. Check the console for any email errors
4. Check the recipient's inbox (and spam folder)

## Troubleshooting

### Error: "You can only send testing emails to your own email address"

**Solution**: Verify a domain in Resend and update `FROM_EMAIL` to use that domain.

### Error: "Invalid API key"

**Solution**: Make sure your `RESEND_API_KEY` in `.env` is correct.

### Emails not being received

**Solutions**:
- Check spam/junk folder
- Verify domain is properly configured in Resend
- Check Resend dashboard for delivery status
- Make sure `FROM_EMAIL` uses a verified domain email

## Production Recommendations

For production:
1. ✅ Verify your own domain
2. ✅ Use a professional email address (e.g., `noreply@yourdomain.com`)
3. ✅ Set up SPF, DKIM, and DMARC records
4. ✅ Monitor email delivery in Resend dashboard
5. ✅ Consider using Resend's webhook for delivery tracking
