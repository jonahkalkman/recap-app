const { withPodfile } = require("expo/config-plugins");
const {
  mergeContents,
} = require("@expo/config-plugins/build/utils/generateCode");

/**
 * Some pods ask for an iOS version that recent Xcode versions no longer
 * support, which fails the build. Raise those to the app's own minimum.
 */
const RAISE_TARGETS = `    minimum_ios = podfile_properties['ios.deploymentTarget'] || '15.1'
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_config|
        pod_ios = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
        if pod_ios && Gem::Version.new(pod_ios) < Gem::Version.new(minimum_ios)
          build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = minimum_ios
        end
      end
    end`;

module.exports = (config) =>
  withPodfile(config, (podfileConfig) => {
    podfileConfig.modResults.contents = mergeContents({
      tag: "min-pod-deployment-target",
      src: podfileConfig.modResults.contents,
      newSrc: RAISE_TARGETS,
      anchor: /post_install do \|installer\|/,
      offset: 1,
      comment: "#",
    }).contents;
    return podfileConfig;
  });
