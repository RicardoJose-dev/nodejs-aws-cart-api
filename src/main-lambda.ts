import * as express from 'express';
import * as AWS from 'aws-sdk';
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module';

const serverlessExpress = require('@vendia/serverless-express');

let cachedHandler;
const expressApp = express();

async function getSecrets(secretName: string): Promise<any> {
  const secretsManager = new AWS.SecretsManager();
  const secret = await secretsManager
    .getSecretValue({ SecretId: secretName })
    .promise();

  if (secret.SecretString) {
    return JSON.parse(secret.SecretString);
  } else {
    throw new Error('error obtaining SecretString');
  }
}

async function bootstrap() {
  if (!cachedHandler) {
    const secretName = process.env.SECRET_NAME;
    try {
      const secrets = await getSecrets(secretName!);
      process.env.DB_HOST = secrets.host;
      process.env.DB_PORT = secrets.port;
      process.env.DB_USERNAME = secrets.username;
      process.env.DB_PASSWORD = secrets.password;
      process.env.DB_NAME = secrets.dbname;
    } catch (error) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: error.message, stack: error.stack }),
      };
    }

    console.log('Initializing NestJS app...');

    const app = await NestFactory.create(
      AppModule,
      new ExpressAdapter(expressApp),
    );

    app.enableCors({
      origin: (_, callback) => callback(null, true),
    });

    app.use(helmet());
    await app.init();

    console.log('NestJS app initialized.');
    cachedHandler = serverlessExpress({ app: expressApp });
  }

  return cachedHandler;
}

export const handler = async (event, context) => {
  const serverlessHandler = await bootstrap();
  return serverlessHandler(event, context);
};
