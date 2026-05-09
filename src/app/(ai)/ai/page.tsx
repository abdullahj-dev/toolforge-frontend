import PageWrapper from '@/components/layout/PageWrapper'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Link from 'next/link'
import styles from './Aitool.module.css'

const AI_TOOLS = [
  { href: '/ai/summarize', label: 'Text Summarizer',    icon: '📋', desc: 'Condense long articles, documents or paragraphs into clean summaries.',              model: 'BART'        },
  { href: '/ai/translate', label: 'Translator',         icon: '🌍', desc: 'Translate text into French, German, Spanish, Arabic and Chinese.',                   model: 'Helsinki-NLP' },
  { href: '/ai/sentiment', label: 'Sentiment Analyzer', icon: '💬', desc: 'Detect whether text is positive, negative or neutral with confidence score.',         model: 'RoBERTa'     },
  { href: '/ai/grammar',   label: 'Grammar Fixer',      icon: '✏️', desc: 'Automatically detect and fix grammar errors in any English text.',                   model: 'Flan-T5'     },
  { href: '/ai/keywords',  label: 'Keyword Extractor',  icon: '🔍', desc: 'Pull the most important keywords and key phrases from any text.',                    model: 'BERT'        },
  { href: '/ai/paraphrase',label: 'Paraphraser',        icon: '🔁', desc: 'Rewrite sentences and paragraphs while preserving the original meaning.',            model: 'T5'          },
]

export default function AIToolsPage() {
  return (
    <PageWrapper>
      <div className={styles.pageHeader}>
        <div className={styles.pageTitleRow}>
          <h1 className={styles.pageTitle}>AI Tools</h1>
          <Badge variant="accent">Powered by HuggingFace</Badge>
        </div>
        <p className={styles.pageSubtitle}>
          Login required. Registered users get 50 uses/day. Premium users get unlimited access.
        </p>
      </div>

      <div className={styles.grid}>
        {AI_TOOLS.map(({ href, label, icon, desc, model }) => (
          <Link key={href} href={href} className={styles.cardLink}>
            <Card className={styles.toolCard}>
              <div className={styles.cardTop}>
                <span className={styles.toolIcon}>{icon}</span>
                <Badge variant="accent">{model}</Badge>
              </div>
              <p className={styles.toolLabel}>{label}</p>
              <p className={styles.toolDesc}>{desc}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card className={styles.noteCard}>
        <p className={styles.noteText}>
          <span className={styles.noteStrong}>Note: </span>
          AI tools use HuggingFace models. First use of each tool may take 20–30 seconds while the model loads. Subsequent calls are faster.
        </p>
      </Card>
    </PageWrapper>
  )
}