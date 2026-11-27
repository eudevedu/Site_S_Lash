import React from 'react'
import { Link } from 'react-router-dom'
import { Instagram, ArrowUpRight } from 'lucide-react'
import { getPublishedInstagramPosts, getHomeInstagramPosts } from '../../lib/instagram'
import InstagramPost from './InstagramPost'

export default function InstagramPortfolio({ config, variant = 'portfolio', socials }) {
  if (variant === 'home') {
    if (config?.showOnHome === false) return null
    const allHomePosts = getHomeInstagramPosts({ ...config, homeLimit: 0 })
    const visiblePosts = getHomeInstagramPosts(config)
    const profileUrl = socials?.instagram || socials?.bio
    const title = config?.homeTitle?.trim() || config?.title || 'Olhares no Instagram'
    const subtitle = config?.homeSubtitle?.trim() || 'Mais detalhes, movimentos e inspirações para o seu próximo olhar.'

    return (
      <section className="home-instagram-section" aria-labelledby="home-instagram-title">
        <div className="lash-container">
          <div className="section-heading">
            <div>
              <span className="eyebrow"><span /> 04 / DIRETO DO INSTAGRAM</span>
              <h2 id="home-instagram-title">{title}</h2>
            </div>
            {profileUrl && (
              <a href={profileUrl} target="_blank" rel="noreferrer" className="text-link">
                Acompanhar no Instagram <ArrowUpRight size={18} />
              </a>
            )}
          </div>

          {visiblePosts.length > 0 ? (
            <>
              <p className="home-instagram-intro">{subtitle}</p>
              <div className="instagram-post-grid">
                {visiblePosts.map(post => (
                  <InstagramPost key={post.id || post.url} url={post.url} title={post.title} />
                ))}
              </div>
              <div className="home-instagram-footer">
                <p className="instagram-section-note">
                  Publicações do Instagram. Se o conteúdo não aparecer, use o link para abri-lo no Instagram.
                </p>
                {config?.enabled && allHomePosts.length > visiblePosts.length && (
                  <Link to="/portfolio" className="text-link">
                    Ver todas as publicações <ArrowUpRight size={16} />
                  </Link>
                )}
              </div>
            </>
          ) : (
            <div className="home-instagram-empty">
              <Instagram size={36} strokeWidth={1.25} />
              <div>
                <h3>Bastidores e novos olhares no Instagram.</h3>
                <p>{subtitle}</p>
              </div>
              {profileUrl && (
                <a href={profileUrl} target="_blank" rel="noreferrer" className="lash-button button-small">
                  Acessar Instagram <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    )
  }

  const posts = getPublishedInstagramPosts(config)
  if (!posts.length) return null
  return <section className="instagram-portfolio" aria-labelledby="instagram-portfolio-title"><div className="section-heading"><div><span className="eyebrow"><Instagram size={15}/>DIRETO DO INSTAGRAM</span><h2 id="instagram-portfolio-title">{config.title || 'Olhares no Instagram'}</h2></div><p>Mais detalhes, movimentos e inspirações para o seu próximo olhar.</p></div><div className="instagram-post-grid">{posts.map(post => <InstagramPost key={post.id || post.url} url={post.url} title={post.title}/>)}</div><p className="instagram-section-note">Publicações do Instagram. Se o conteúdo não aparecer, use o link para abri-lo no Instagram.</p></section>
}
