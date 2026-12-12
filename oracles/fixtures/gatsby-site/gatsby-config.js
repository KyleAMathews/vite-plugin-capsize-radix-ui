// The plugin's options come from the environment, so the oracle can build the
// same site with each variant it judges.
const options = JSON.parse(process.env.TYPOGRAPHY_NEXT_FIXTURE_OPTIONS || `{}`)

module.exports = {
  siteMetadata: { title: `Typography fixture` },
  plugins: [
    {
      resolve: `gatsby-plugin-typography-next`,
      options: { pathToConfigModule: `src/utils/typography`, ...options },
    },
  ],
}
