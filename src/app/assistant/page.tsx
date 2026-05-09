import PageWrapper from '@/components/layout/PageWrapper'
import ChatWindow from '@/components/assistant/ChatWindow'
import Badge from '@/components/ui/Badge'
import styles from './AssistantPage.module.css'

export default function AssistantPage() {
  return (
    <PageWrapper maxWidth="740px">
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>ToolForge Assistant</h1>
          <Badge variant="accent">AI</Badge>
        </div>
        <p className={styles.body}>
          Ask anything about ToolForge — tools, features, pricing, or how to get started.
          The assistant only answers questions about this platform.
        </p>
      </div>

      <div className={styles.chatPane}>
        <ChatWindow />
      </div>
    </PageWrapper>
  )
}