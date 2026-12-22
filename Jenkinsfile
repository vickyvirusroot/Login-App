
pipeline {
    agent any

    environment {
        AWS_REGION    = 'eu-north-1'
        AWS_ACCOUNT   = '469245625633'
        APP_INSTANCE  = 'i-00928cb268c411a35'
        ECR_REGISTRY  = '469245625633.dkr.ecr.eu-north-1.amazonaws.com'
        BACKEND_IMAGE = '469245625633.dkr.ecr.eu-north-1.amazonaws.com/login-backend:latest'
        FRONTEND_IMAGE = '469245625633.dkr.ecr.eu-north-1.amazonaws.com/login-frontend:latest'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    docker build -t "$BACKEND_IMAGE" ./login-backend
                    docker build -t "$FRONTEND_IMAGE" ./login-frontend
                '''
            }
        }

        stage('Push Images to ECR') {
            steps {
                sh '''
                    aws ecr get-login-password --region "$AWS_REGION" |
                    docker login --username AWS --password-stdin "$ECR_REGISTRY"

                    docker push "$BACKEND_IMAGE"
                    docker push "$FRONTEND_IMAGE"
                '''
            }
        }

        stage('Deploy to Login EC2') {
            steps {
                sh '''
                    COMMAND_ID=$(aws ssm send-command \
                      --region "$AWS_REGION" \
                      --instance-ids "$APP_INSTANCE" \
                      --document-name "AWS-RunShellScript" \
                      --parameters '{"commands":["cd /home/ec2-user/Login-App && \
                                                  aws ecr get-login-password --region eu-north-1 | \
                                                  docker login --username AWS --password-stdin 469245625633.dkr.ecr.eu-north-1.amazonaws.com && \
                                                  git pull origin master && \
                                                  docker compose pull && \
                                                  docker compose up -d --remove-orphans"]}' \
                      --query "Command.CommandId" \
                      --output text)

                    echo "Deployment command: $COMMAND_ID"

                    for i in $(seq 1 60); do
                        STATUS=$(aws ssm get-command-invocation \
                          --region "$AWS_REGION" \
                          --command-id "$COMMAND_ID" \
                          --instance-id "$APP_INSTANCE" \
                          --query "Status" \
                          --output text 2>/dev/null || true)

                        echo "Deployment status: $STATUS"

                        if [ "$STATUS" = "Success" ]; then
                            echo "Deployment successful!"
                            exit 0
                        fi

                        if [ "$STATUS" = "Failed" ] || \
                           [ "$STATUS" = "TimedOut" ] || \
                           [ "$STATUS" = "Cancelled" ]; then
                            echo "Deployment failed!"
                            exit 1
                        fi

                        sleep 5
                    done

                    echo "Deployment timed out!"
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'Login App deployed successfully!'
        }
        failure {
            echo 'Login App deployment failed. Check the console output.'
        }
    }
}
