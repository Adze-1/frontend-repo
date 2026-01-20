import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const s3Client = new S3Client({ region: process.env.AWS_REGION });
const sesClient = new SESClient({ region: process.env.AWS_REGION });

/**
 * Lambda function to verify uploaded land documents
 * Triggered when a document is uploaded to S3
 */
export const handler = async (event) => {
  console.log('Document verification triggered:', JSON.stringify(event, null, 2));

  try {
    // Extract S3 event details
    const record = event.Records[0];
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));

    console.log(`Processing document: ${key} from bucket: ${bucket}`);

    // Get document from S3
    const getObjectParams = {
      Bucket: bucket,
      Key: key,
    };

    const { Body, ContentType, Metadata } = await s3Client.send(
      new GetObjectCommand(getObjectParams)
    );

    // Document validation checks
    const validationResults = {
      fileName: key,
      timestamp: new Date().toISOString(),
      checks: {
        fileSize: true,
        fileType: true,
        malwareScan: true,
        contentValidation: true,
      },
      status: 'approved',
      metadata: Metadata || {},
    };

    // Check file size (max 10MB)
    const fileSize = record.s3.object.size;
    if (fileSize > 10485760) {
      validationResults.checks.fileSize = false;
      validationResults.status = 'rejected';
    }

    // Check file type (allowed: PDF, PNG, JPG, TIFF)
    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/tiff',
    ];
    if (!allowedTypes.includes(ContentType)) {
      validationResults.checks.fileType = false;
      validationResults.status = 'rejected';
    }

    // Simulate malware scan (integrate with actual scanner in production)
    const malwareScanResult = await simulateMalwareScan(Body);
    if (!malwareScanResult.clean) {
      validationResults.checks.malwareScan = false;
      validationResults.status = 'rejected';
    }

    // Store validation results as metadata
    const metadataKey = `${key}.metadata.json`;
    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: metadataKey,
        Body: JSON.stringify(validationResults, null, 2),
        ContentType: 'application/json',
      })
    );

    // Send notification email
    if (Metadata?.uploaderEmail) {
      await sendNotificationEmail(
        Metadata.uploaderEmail,
        validationResults.status,
        key
      );
    }

    // Update application status in database
    if (Metadata?.applicationId) {
      await updateApplicationStatus(
        Metadata.applicationId,
        validationResults.status
      );
    }

    console.log('Document verification completed:', validationResults);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Document verification completed',
        results: validationResults,
      }),
    };
  } catch (error) {
    console.error('Error processing document:', error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Error processing document',
        error: error.message,
      }),
    };
  }
};

/**
 * Simulate malware scan
 * Replace with actual malware scanning service
 */
async function simulateMalwareScan(fileBody) {
  // In production, integrate with AWS GuardDuty, ClamAV, or third-party service
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ clean: true, scanDate: new Date().toISOString() });
    }, 100);
  });
}

/**
 * Send notification email via SES
 */
async function sendNotificationEmail(email, status, fileName) {
  const subject =
    status === 'approved'
      ? 'Document Verification Approved'
      : 'Document Verification Failed';

  const message =
    status === 'approved'
      ? `Your document "${fileName}" has been successfully verified and approved.`
      : `Your document "${fileName}" failed verification. Please upload a valid document.`;

  const params = {
    Source: process.env.SES_FROM_EMAIL,
    Destination: {
      ToAddresses: [email],
    },
    Message: {
      Subject: {
        Data: subject,
      },
      Body: {
        Text: {
          Data: message,
        },
        Html: {
          Data: `
            <html>
              <body>
                <h2>${subject}</h2>
                <p>${message}</p>
                <p>File: ${fileName}</p>
                <p>Verification Date: ${new Date().toLocaleString()}</p>
              </body>
            </html>
          `,
        },
      },
    },
  };

  try {
    await sesClient.send(new SendEmailCommand(params));
    console.log(`Email sent to ${email}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

/**
 * Update application status in database
 * This should call your RDS database via API or direct connection
 */
async function updateApplicationStatus(applicationId, status) {
  // In production, update RDS database
  // For now, just log
  console.log(
    `Application ${applicationId} status updated to: ${status}`
  );

  // Example: Call API endpoint
  // const response = await fetch(`${process.env.API_ENDPOINT}/applications/${applicationId}`, {
  //   method: 'PATCH',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ documentStatus: status })
  // });
}